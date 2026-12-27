import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { isDBReady } from "../config/db.js";
import { getCatalogEpoch } from "../middleware/cache.js";
import { catalogRepository } from "../repositories/catalogRepository.js";
import { CATEGORIES_SEED, PRODUCTS_CATALOG } from "../data/productsCatalog.js";
import { AppError } from "../middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const businessConfigPath = path.resolve(__dirname, "../config/business.config.json");

let cachedBusinessConfig = null;
let businessConfigLoadedAt = 0;

// Bounded short-TTL public read cache automatically invalidated when Admin bumps catalogEpoch
const READ_CACHE_TTL_MS = 15_000;
const READ_CACHE_MAX = 40;
const publicReadCache = new Map();
const inFlightReads = new Map();

function getReadCached(key) {
  const entry = publicReadCache.get(key);
  if (!entry) return null;
  if (entry.epoch !== getCatalogEpoch() || entry.expiresAt <= Date.now()) {
    publicReadCache.delete(key);
    return null;
  }
  return entry.data;
}

function setReadCached(key, data) {
  if (publicReadCache.size >= READ_CACHE_MAX) {
    const oldestKey = publicReadCache.keys().next().value;
    if (oldestKey) publicReadCache.delete(oldestKey);
  }
  publicReadCache.set(key, {
    data,
    epoch: getCatalogEpoch(),
    expiresAt: Date.now() + READ_CACHE_TTL_MS,
  });
}

async function cachedRead(cacheKey, loader) {
  const cached = getReadCached(cacheKey);
  if (cached) return cached;

  const fullKey = `${getCatalogEpoch()}:${cacheKey}`;
  if (inFlightReads.has(fullKey)) {
    return inFlightReads.get(fullKey);
  }

  const promise = (async () => {
    const data = await loader();
    setReadCached(cacheKey, data);
    return data;
  })();

  inFlightReads.set(fullKey, promise);
  try {
    return await promise;
  } finally {
    inFlightReads.delete(fullKey);
  }
}

export function getBusinessConfig() {
  const now = Date.now();
  if (cachedBusinessConfig && now - businessConfigLoadedAt < 60_000) {
    return cachedBusinessConfig;
  }
  try {
    cachedBusinessConfig = JSON.parse(fs.readFileSync(businessConfigPath, "utf8"));
  } catch {
    cachedBusinessConfig = {
      brandName: "Tatsam Ayurved",
      shipping: { standardShippingChargeInr: 49, freeShippingThresholdInr: 399 },
    };
  }
  businessConfigLoadedAt = now;
  return cachedBusinessConfig;
}

export async function getCategories() {
  if (!isDBReady()) {
    return { categories: CATEGORIES_SEED, source: "static_fallback" };
  }
  return cachedRead("categories", async () => {
    const categories = await catalogRepository.findActiveCategories();
    return { categories, source: "mongodb" };
  });
}

export async function suggestProducts(rawQuery) {
  const q = (rawQuery || "").toString().trim();
  if (q.length < 2) return { suggestions: [] };

  if (!isDBReady()) {
    const lower = q.toLowerCase();
    const suggestions = PRODUCTS_CATALOG.filter(
      (p) =>
        p.isActive &&
        (p.name.toLowerCase().includes(lower) || p.categoryName.toLowerCase().includes(lower))
    )
      .slice(0, 6)
      .map((p) => ({
        name: p.name,
        slug: p.slug,
        categoryName: p.categoryName,
        salePrice: p.salePrice,
        regularPrice: p.regularPrice,
        primaryImage: p.primaryImage,
      }));
    return { suggestions };
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const suggestions = await catalogRepository.suggestActiveProducts(regex, 6);
  return { suggestions };
}

export async function listProducts(query = {}) {
  const { category, search, bestseller, featured, combo, sort = "featured", page = 1, limit = 24 } = query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 24));

  if (!isDBReady()) {
    let list = PRODUCTS_CATALOG.filter((p) => p.isActive);
    if (category && category !== "all") {
      list =
        category === "combos"
          ? list.filter((p) => p.isCombo)
          : list.filter((p) => p.categorySlug === category);
    }
    if (bestseller === "true") list = list.filter((p) => p.isBestseller);
    if (featured === "true") list = list.filter((p) => p.isFeatured);
    if (combo === "true") list = list.filter((p) => p.isCombo);
    if (search) {
      const q = search.toString().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") list.sort((a, b) => a.salePrice - b.salePrice);
    else if (sort === "price-desc") list.sort((a, b) => b.salePrice - a.salePrice);
    else if (sort === "discount") list.sort((a, b) => b.discountPercentage - a.discountPercentage);
    else list.sort((a, b) => Number(Boolean(b.isCombo)) - Number(Boolean(a.isCombo)) || Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));

    const total = list.length;
    const products = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);
    return {
      products,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      source: "static_fallback",
    };
  }

  const filter = { isActive: true };
  if (category && category !== "all") {
    if (category === "combos") filter.isCombo = true;
    else filter.categorySlug = category;
  }
  if (bestseller === "true") filter.isBestseller = true;
  if (featured === "true") filter.isFeatured = true;
  if (combo === "true") filter.isCombo = true;
  if (search) {
    const regex = new RegExp(search.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { shortDescription: regex }, { categoryName: regex }];
  }

  let sortObj = { isBestseller: -1, createdAt: -1 };
  if (sort === "price-asc") sortObj = { salePrice: 1 };
  else if (sort === "price-desc") sortObj = { salePrice: -1 };
  else if (sort === "discount") sortObj = { discountPercentage: -1 };

  const runQuery = async () => {
    const { products, total } = await catalogRepository.findPaginatedProducts({
      filter,
      sortObj,
      page: pageNum,
      limit: limitNum,
    });
    return {
      products,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      source: "mongodb",
    };
  };

  // Skip publicReadCache for arbitrary free-text search strings to prevent key eviction churn
  if (search) {
    return runQuery();
  }
  const cacheKey = `products:${category || "all"}:${bestseller || ""}:${featured || ""}:${combo || ""}:${sort}:${pageNum}:${limitNum}`;
  return cachedRead(cacheKey, runQuery);
}

export async function getProductDetailBySlug(slug) {
  if (!isDBReady()) {
    const product = PRODUCTS_CATALOG.find((p) => p.slug === slug && p.isActive);
    if (!product) throw new AppError("Product not found", 404);
    const related = PRODUCTS_CATALOG.filter((p) => p.slug !== slug && p.isActive).slice(0, 4);
    return { product, related, source: "static_fallback" };
  }

  return cachedRead(`product:${slug}`, async () => {
    const found = await catalogRepository.findProductWithRelated(slug);
    if (!found) throw new AppError("Product not found", 404);
    return { ...found, source: "mongodb" };
  });
}
