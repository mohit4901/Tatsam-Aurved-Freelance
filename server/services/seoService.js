import { ENV } from "../config/env.js";
import { isDBReady } from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { CATEGORIES_SEED, PRODUCTS_CATALOG } from "../data/productsCatalog.js";
import { JOURNAL_ARTICLES, getJournalBySlug } from "../data/journalData.js";
import {
  getBusinessConfig,
  getCategories,
  getProductDetailBySlug,
  listProducts,
} from "./catalogService.js";
import { reviewService } from "./reviewService.js";
import { AppError } from "../middleware/errorHandler.js";

const DEFAULT_LOGO =
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797838/tatsam-ayurved/images/brand/logo.webp";
const DEFAULT_HERO =
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797917918/tatsam-ayurved/images/brand/hero-banner-1.png";

const STATIC_POLICY_META = {
  "/about": {
    title: "About Tatsam Ayurved — Authentic Proprietary Ayurvedic Formulations",
    description:
      "Learn about Tatsam Ayurved (Tatsum Ayurveda, Panipat, Haryana) and our proprietary formulations across liver care, digestion, skin relief, heart health, and vitality.",
    h1: "About Tatsam Ayurved",
    intro:
      "Tatsam Ayurved brings traditional Ayurvedic proprietary remedies crafted for everyday liver care, digestion, skin comfort, cardiovascular wellness, and vitality.",
    schemaType: "AboutPage",
  },
  "/contact": {
    title: "Contact Us & Grievance Desk — Tatsam Ayurved",
    description:
      "Reach Tatsam Ayurved customer support in Panipat, Haryana by email or phone, and view Grievance Officer details and support hours.",
    h1: "Contact Tatsam Ayurved",
    intro:
      "Connect with the Tatsam Ayurved Customer Support and Grievance Desk in Panipat, Haryana.",
    schemaType: "ContactPage",
  },
  "/privacy-policy": {
    title: "Privacy Policy — Tatsam Ayurved",
    description:
      "Read how Tatsam Ayurved collects, handles, secures, and retains customer contact, order, and delivery information.",
    h1: "Privacy Policy — Tatsam Ayurved",
    intro: "Information collection, privacy safeguards, cookies, and customer rights at Tatsam Ayurved.",
    schemaType: "WebPage",
  },
  "/refund-policy": {
    title: "Refund & Return Policy — Tatsam Ayurved",
    description:
      "Review Tatsam Ayurved's 7-day return eligibility conditions, replacement guidelines, and refund timelines.",
    h1: "Refund & Return Policy — Tatsam Ayurved",
    intro: "Return eligibility, replacement criteria, cancellation terms, and refund processing timelines.",
    schemaType: "WebPage",
  },
  "/shipping-policy": {
    title: "Shipping Policy — Tatsam Ayurved",
    description:
      "View domestic shipping charges, ₹399 free shipping threshold, 2–3 business day processing, and WhatsApp tracking updates from Tatsam Ayurved.",
    h1: "Shipping Policy — Tatsam Ayurved",
    intro: "Domestic Indian shipping timelines, ₹399 free shipping threshold, and dispatch tracking information.",
    schemaType: "WebPage",
  },
  "/terms-of-service": {
    title: "Terms of Service — Tatsam Ayurved",
    description:
      "Read the Terms of Service governing website access, orders, pricing, payments, and legal provisions at Tatsam Ayurved.",
    h1: "Terms of Service — Tatsam Ayurved",
    intro: "Terms governing website usage, orders, online payments, and product purchases on Tatsam Ayurved.",
    schemaType: "WebPage",
  },
};

const PRIVATE_PATHS = new Set(["/checkout", "/account", "/orders", "/wishlist", "/cart"]);

export function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getSiteOrigin(req = null) {
  if (ENV.PUBLIC_SITE_URL) return ENV.PUBLIC_SITE_URL;
  if (req) return `${req.protocol}://${req.get("host")}`;
  return "https://tatsumayurveda.com";
}

function normalizePath(pathname = "/") {
  const clean = pathname.split("?")[0].replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

function buildOrgJsonLd(siteUrl, businessConfig) {
  const address = businessConfig?.registeredAddress || "";
  const sameAs = [businessConfig?.instagram].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: businessConfig?.brandName || "Tatsam Ayurved",
    alternateName: [
      businessConfig?.legalBusinessName || "TATSUM AYURVEDA",
      "Tatsum Ayurveda",
      "Tatsam Ayurveda",
      "Tatsam Ayurved",
    ],
    url: `${siteUrl}/`,
    logo: DEFAULT_LOGO,
    image: DEFAULT_HERO,
    description:
      "Tatsam Ayurved (Tatsum Ayurveda) offers authentic Ayurvedic proprietary formulations including pure Himalayan Shudh Shilajit Gold resin, liver detox care, digestive syrups, skin allergy relief, heart care, immunity, vitality, and women's wellness.",
    email: businessConfig?.supportEmail || undefined,
    telephone: businessConfig?.supportPhone || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
          addressLocality: "Panipat",
          addressRegion: "Haryana",
          postalCode: "132103",
          addressCountry: "IN",
        }
      : undefined,
  };
}

function buildBreadcrumbJsonLd(siteUrl, crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      item: c.path.startsWith("http") ? c.path : `${siteUrl}${c.path}`,
    })),
  };
}

function buildProductJsonLd(siteUrl, product, businessConfig, reviewData = null) {
  const productUrl = `${siteUrl}/products/${product.slug}`;
  const threshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
  const shippingFee = product.salePrice >= threshold ? 0 : businessConfig?.shipping?.standardShippingChargeInr ?? 49;
  const images = (product.galleryImages?.length ? product.galleryImages : [product.primaryImage]).filter(Boolean);
  const nextYearDate = new Date();
  nextYearDate.setFullYear(nextYearDate.getFullYear() + 1);
  const priceValidUntil = nextYearDate.toISOString().split("T")[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.seoDescription || product.fullDescription || product.shortDescription,
    image: images,
    sku: product.sku,
    mpn: product.sku,
    brand: {
      "@type": "Brand",
      name: "Tatsam Ayurved",
    },
    category: product.categoryName,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: String(product.salePrice),
      priceValidUntil,
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: businessConfig?.brandName || "Tatsam Ayurved",
        url: `${siteUrl}/`,
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: String(shippingFee),
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 3,
            maxValue: 7,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: businessConfig?.returnsAndRefunds?.returnEligibilityWindowDays ?? 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    },
  };

  // Emit AggregateRating & Review schema ONLY for genuine verified MongoDB reviews
  if (reviewData?.summary?.totalReviews > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(reviewData.summary.averageRating),
      reviewCount: String(reviewData.summary.totalReviews),
    };
    jsonLd.review = (reviewData.reviews || []).slice(0, 5).map((r) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: String(r.rating),
        bestRating: "5",
      },
      author: {
        "@type": "Person",
        name: r.reviewerName || "Customer",
      },
      name: r.title || undefined,
      reviewBody: r.comment,
      datePublished: r.createdAt ? new Date(r.createdAt).toISOString().split("T")[0] : undefined,
    }));
  }

  return jsonLd;
}

export async function resolvePageSeo({ pathname = "/", query = {}, req = null }) {
  const siteUrl = getSiteOrigin(req);
  const path = normalizePath(pathname);
  const businessConfig = getBusinessConfig();

  // Fail closed with 503 if MongoDB URI is expected but temporarily down during dynamic lookups
  const requireDbSafely = () => {
    if (ENV.MONGODB_URI && !isDBReady()) {
      throw new AppError("Catalog database temporarily unavailable", 503, "DB_UNAVAILABLE");
    }
  };

  if (PRIVATE_PATHS.has(path)) {
    const label = path.replace("/", "").replace(/^\w/, (c) => c.toUpperCase());
    return {
      status: 200,
      robots: "noindex, nofollow",
      canonicalUrl: `${siteUrl}${path}`,
      title: `${label} — Tatsam Ayurved`,
      description: `Customer ${label.toLowerCase()} page on Tatsam Ayurved.`,
      ogImage: DEFAULT_LOGO,
      ogType: "website",
      jsonLd: [],
      ssrHtml: `<main><h1>${escapeHtml(label)}</h1><p>Private customer flow on Tatsam Ayurved.</p><p><a href="${siteUrl}/shop">Continue Shopping</a></p></main>`,
    };
  }

  if (path === "/") {
    const [{ categories }, { products }] = await Promise.all([
      getCategories().catch(() => ({ categories: CATEGORIES_SEED })),
      listProducts({ limit: 30 }).catch(() => ({ products: PRODUCTS_CATALOG })),
    ]);

    const catLinks = categories
      .map((c) => `<li><a href="/categories/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a></li>`)
      .join("");
    const prodLinks = products
      .map(
        (p) =>
          `<li><a href="/products/${escapeHtml(p.slug)}">${escapeHtml(p.name)} — ₹${p.salePrice}</a></li>`
      )
      .join("");

    return {
      status: 200,
      robots: "index, follow",
      canonicalUrl: `${siteUrl}/`,
      title: "Tatsam Ayurved (Tatsum Ayurveda) — Pure Himalayan Shilajit & Ayurvedic Care",
      description:
        "Shop authentic Tatsam Ayurved (Tatsum Ayurveda) formulations: pure Himalayan Shudh Shilajit Gold resin, liver detox care, digestive syrups, skin allergy relief, heart care, immunity, vitality & women's health.",
      ogImage: DEFAULT_HERO,
      ogType: "website",
      jsonLd: [
        buildOrgJsonLd(siteUrl, businessConfig),
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Tatsam Ayurved",
          alternateName: "Tatsum Ayurveda",
          url: `${siteUrl}/`,
          potentialAction: {
            "@type": "SearchAction",
            target: `${siteUrl}/shop?search={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What categories of products does Tatsam Ayurved offer?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Tatsam Ayurved offers Ayurvedic proprietary formulations across Liver Care, Gut & Digestion, Skin & Allergy Care, Heart Care, Immunity & Vitality (including Shudh Shilajit Gold resin & Purush Ratna), and Women's Health (LUCO-21).",
              },
            },
            {
              "@type": "Question",
              name: "How do I use Tatsam Ayurved Shudh Shilajit Gold resin?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Dissolve a small pea-sized portion (about 250–500 mg) of Shudh Shilajit Gold resin in lukewarm water or warm milk once or twice daily, or as directed by your Ayurvedic physician.",
              },
            },
            {
              "@type": "Question",
              name: "Does Tatsam Ayurved offer free shipping and rewards?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes, shipping is free on orders above ₹399 across India, and every order earns Tatsam Coins redeemable for instant discounts on future purchases (10 coins = ₹1).",
              },
            },
          ],
        },
      ],
      ssrHtml: `<main><h1>Six Everyday Wellness Areas by Tatsam Ayurved. Which One Needs Care?</h1><p>Explore 100% Ayurvedic proprietary formulations crafted by Tatsam Ayurved (Tatsum Ayurveda) including pure Himalayan Shudh Shilajit Gold resin, liver detox care, gut digestion, skin relief, cardiovascular balance, immunity, and women's health.</p><nav aria-label="Categories"><ul>${catLinks}</ul></nav><section><h2>Featured Ayurvedic Formulations</h2><ul>${prodLinks}</ul></section><nav aria-label="Information"><a href="/about">About Us</a> | <a href="/journal">Ayurvedic Journal</a> | <a href="/journal/how-to-use-pure-himalayan-shilajit-resin">Shilajit Guide</a> | <a href="/contact">Contact Us</a></nav></main>`,
    };
  }

  if (path === "/shop") {
    const catParam = String(query.category || "").trim().toLowerCase();
    const hasFilterQuery = Boolean(
      query.search || query.sort || query.bestseller || query.combo || Number(query.page) > 1
    );
    const canonicalUrl =
      catParam && catParam !== "all"
        ? `${siteUrl}/categories/${catParam}`
        : `${siteUrl}/shop`;

    const { products } = await listProducts({ category: catParam || "all", limit: 25 }).catch(() => ({
      products: PRODUCTS_CATALOG,
    }));

    return {
      status: 200,
      robots: hasFilterQuery || (catParam && catParam !== "all") ? "noindex, follow" : "index, follow",
      canonicalUrl,
      title: "Shop All Ayurvedic Remedies & Combos — Tatsam Ayurved",
      description:
        "Browse the complete catalog of Tatsam Ayurved proprietary syrups, capsules, churnas, avlehs, herbal teas, creams, and value combos.",
      ogImage: DEFAULT_HERO,
      ogType: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "All Ayurvedic Remedies — Tatsam Ayurved",
          url: `${siteUrl}/shop`,
        },
        buildBreadcrumbJsonLd(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Shop All Remedies", path: "/shop" },
        ]),
      ],
      ssrHtml: `<main><h1>All Ayurvedic Remedies &amp; Value Combos — Tatsam Ayurved</h1><p>Explore genuine proprietary formulations across liver care, digestion, skin care, heart support, immunity, and women's wellness.</p><ul>${products
        .map((p) => `<li><a href="/products/${escapeHtml(p.slug)}">${escapeHtml(p.name)} — ₹${p.salePrice}</a></li>`)
        .join("")}</ul></main>`,
    };
  }

  if (path.startsWith("/categories/")) {
    const slug = path.replace("/categories/", "").trim().toLowerCase();
    requireDbSafely();
    const { categories } = await getCategories();
    const category = categories.find((c) => c.slug === slug);
    if (!category) {
      return {
        status: 404,
        robots: "noindex, nofollow",
        canonicalUrl: `${siteUrl}/categories/${slug}`,
        title: "Category Not Found — Tatsam Ayurved",
        description: "The requested Ayurvedic category could not be found.",
        ogImage: DEFAULT_LOGO,
        ogType: "website",
        jsonLd: [],
        ssrHtml: `<main><h1>Category Not Found (404)</h1><p><a href="/shop">Browse All Ayurvedic Remedies</a></p></main>`,
      };
    }

    const { products } = await listProducts({ category: slug, limit: 50 });
    return {
      status: 200,
      robots: "index, follow",
      canonicalUrl: `${siteUrl}/categories/${category.slug}`,
      title: `${category.name} — Ayurvedic Formulations | Tatsam Ayurved`,
      description:
        category.description ||
        `Shop authentic ${category.name} proprietary remedies by Tatsam Ayurved.`,
      ogImage: category.image || DEFAULT_HERO,
      ogType: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${category.name} — Tatsam Ayurved`,
          description: category.description,
          url: `${siteUrl}/categories/${category.slug}`,
        },
        buildBreadcrumbJsonLd(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Shop", path: "/shop" },
          { name: category.name, path: `/categories/${category.slug}` },
        ]),
      ],
      ssrHtml: `<main><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/shop">Shop</a> / <span>${escapeHtml(category.name)}</span></nav><h1>${escapeHtml(category.name)} — Tatsam Ayurved</h1><p>${escapeHtml(category.description)}</p><ul>${products
        .map(
          (p) =>
            `<li><a href="/products/${escapeHtml(p.slug)}">${escapeHtml(p.name)}</a> — ₹${p.salePrice} (${escapeHtml(p.sizeQuantity || "")})</li>`
        )
        .join("")}</ul></main>`,
    };
  }

  if (path.startsWith("/products/")) {
    const slug = path.replace("/products/", "").trim().toLowerCase();
    requireDbSafely();
    try {
      const [{ product, related }, reviewData] = await Promise.all([
        getProductDetailBySlug(slug),
        reviewService.listProductReviews(slug).catch(() => null),
      ]);
      const ingredientsHtml = (product.ingredients || [])
        .map((ing) => `<li><strong>${escapeHtml(ing.name)}</strong>: ${escapeHtml(ing.detail || ing.role || "")}</li>`)
        .join("");
      const benefitsHtml = (product.benefits || [])
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join("");

      return {
        status: 200,
        robots: "index, follow",
        canonicalUrl: `${siteUrl}/products/${product.slug}`,
        title: product.seoTitle || `${product.name} — Tatsam Ayurved`,
        description: product.seoDescription || product.shortDescription,
        ogImage: product.primaryImage || DEFAULT_HERO,
        ogType: "product",
        jsonLd: [
          buildProductJsonLd(siteUrl, product, businessConfig, reviewData),
          buildBreadcrumbJsonLd(siteUrl, [
            { name: "Home", path: "/" },
            { name: product.categoryName, path: `/categories/${product.categorySlug}` },
            { name: product.name, path: `/products/${product.slug}` },
          ]),
        ],
        ssrHtml: `<main><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/categories/${escapeHtml(product.categorySlug)}">${escapeHtml(product.categoryName)}</a> / <span>${escapeHtml(product.name)}</span></nav><h1>${escapeHtml(product.name)}</h1><p>${escapeHtml(product.shortDescription)}</p><p>Price: ₹${product.salePrice} (MRP ₹${product.regularPrice}) • ${product.stockQuantity > 0 ? "In Stock" : "Out of Stock"} • SKU: ${escapeHtml(product.sku)}</p><p>${escapeHtml(product.fullDescription)}</p>${ingredientsHtml ? `<section><h2>Ingredients</h2><ul>${ingredientsHtml}</ul></section>` : ""}${benefitsHtml ? `<section><h2>Key Benefits</h2><ul>${benefitsHtml}</ul></section>` : ""}${product.usageInstructions ? `<section><h2>Directions for Use</h2><p>${escapeHtml(product.usageInstructions)}</p></section>` : ""}<section><h2>Related Products</h2><ul>${(related || [])
          .map((r) => `<li><a href="/products/${escapeHtml(r.slug)}">${escapeHtml(r.name)}</a></li>`)
          .join("")}</ul></section></main>`,
      };
    } catch (err) {
      if (err?.statusCode === 404) {
        return {
          status: 404,
          robots: "noindex, nofollow",
          canonicalUrl: `${siteUrl}/products/${slug}`,
          title: "Product Not Found — Tatsam Ayurved",
          description: "The requested Ayurvedic product was not found.",
          ogImage: DEFAULT_LOGO,
          ogType: "website",
          jsonLd: [],
          ssrHtml: `<main><h1>Product Not Found (404)</h1><p>This product is unavailable or has been discontinued.</p><p><a href="/shop">Browse Active Remedies</a></p></main>`,
        };
      }
      throw err;
    }
  }

  if (path === "/journal") {
    return {
      status: 200,
      robots: "index, follow",
      canonicalUrl: `${siteUrl}/journal`,
      title: "Ayurvedic Wellness Journal & Usage Guides — Tatsam Ayurved",
      description:
        "Read educational guides on Ayurvedic liver and digestive routines, gentle skincare habits, herbal infusions, and proper formulation storage.",
      ogImage: DEFAULT_HERO,
      ogType: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Tatsam Ayurved Wellness Journal",
          url: `${siteUrl}/journal`,
        },
        buildBreadcrumbJsonLd(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Journal", path: "/journal" },
        ]),
      ],
      ssrHtml: `<main><h1>Tatsam Ayurved Wellness Journal</h1><p>Educational guides covering digestion, skin care, herbal teas, and traditional Ayurvedic formulation forms.</p><ul>${JOURNAL_ARTICLES.map(
        (a) =>
          `<li><a href="/journal/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> — ${escapeHtml(a.excerpt)}</li>`
      ).join("")}</ul></main>`,
    };
  }

  if (path.startsWith("/journal/")) {
    const slug = path.replace("/journal/", "").trim().toLowerCase();
    const article = getJournalBySlug(slug);
    if (!article) {
      return {
        status: 404,
        robots: "noindex, nofollow",
        canonicalUrl: `${siteUrl}/journal/${slug}`,
        title: "Article Not Found — Tatsam Ayurved",
        description: "The requested wellness journal article could not be found.",
        ogImage: DEFAULT_LOGO,
        ogType: "website",
        jsonLd: [],
        ssrHtml: `<main><h1>Article Not Found (404)</h1><p><a href="/journal">Back to Tatsam Ayurved Journal</a></p></main>`,
      };
    }

    return {
      status: 200,
      robots: "index, follow",
      canonicalUrl: `${siteUrl}/journal/${article.slug}`,
      title: article.seoTitle,
      description: article.seoDescription,
      ogImage: article.image || DEFAULT_HERO,
      ogType: "article",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.seoDescription,
          image: article.image,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          author: {
            "@type": "Organization",
            name: article.author,
          },
          publisher: {
            "@type": "Organization",
            name: "Tatsam Ayurved",
            logo: {
              "@type": "ImageObject",
              url: DEFAULT_LOGO,
            },
          },
          mainEntityOfPage: `${siteUrl}/journal/${article.slug}`,
        },
        buildBreadcrumbJsonLd(siteUrl, [
          { name: "Home", path: "/" },
          { name: "Journal", path: "/journal" },
          { name: article.title, path: `/journal/${article.slug}` },
        ]),
      ],
      ssrHtml: `<main><article><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/journal">Journal</a> / <span>${escapeHtml(article.title)}</span></nav><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt)}</p>${article.sections
        .map(
          (s) =>
            `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
              .map((p) => `<p>${escapeHtml(p)}</p>`)
              .join("")}</section>`
        )
        .join("")}<section><h2>Related Links</h2><p><a href="/categories/${escapeHtml(article.relatedCategorySlug)}">Explore Category</a></p></section></article></main>`,
    };
  }

  if (STATIC_POLICY_META[path]) {
    const meta = STATIC_POLICY_META[path];
    return {
      status: 200,
      robots: "index, follow",
      canonicalUrl: `${siteUrl}${path}`,
      title: meta.title,
      description: meta.description,
      ogImage: DEFAULT_LOGO,
      ogType: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": meta.schemaType,
          name: meta.title,
          url: `${siteUrl}${path}`,
          description: meta.description,
        },
        buildBreadcrumbJsonLd(siteUrl, [
          { name: "Home", path: "/" },
          { name: meta.h1, path },
        ]),
      ],
      ssrHtml: `<main><h1>${escapeHtml(meta.h1)}</h1><p>${escapeHtml(meta.intro)}</p><p>Official Support: ${escapeHtml(businessConfig?.supportEmail || "")} | ${escapeHtml(businessConfig?.registeredAddress || "")}</p></main>`,
    };
  }

  // Fallback for unknown paths: genuine 404 (avoid soft 404s!)
  return {
    status: 404,
    robots: "noindex, nofollow",
    canonicalUrl: `${siteUrl}${path}`,
    title: "Page Not Found (404) — Tatsam Ayurved",
    description: "The page you requested could not be found on Tatsam Ayurved.",
    ogImage: DEFAULT_LOGO,
    ogType: "website",
    jsonLd: [],
    ssrHtml: `<main><h1>Page Not Found (404)</h1><p>We could not find ${escapeHtml(path)}.</p><p><a href="/">Go to Tatsam Ayurved Homepage</a> | <a href="/shop">Shop All Products</a></p></main>`,
  };
}

export function injectSeoIntoHtml(templateHtml, seo) {
  let html = templateHtml;

  // Replace default title, description & strip any static canonical before injecting route canonical
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/>/gi, "");
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${escapeHtml(seo.ogType || "website")}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage || DEFAULT_HERO)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage || DEFAULT_HERO)}" />`
  );

  const jsonLdScripts = (seo.jsonLd || [])
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/<\/script>/gi, "<\\/script>")}</script>`
    )
    .join("\n    ");

  const extraHead = [
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots || "index, follow")}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    jsonLdScripts,
  ]
    .filter(Boolean)
    .join("\n    ");

  html = html.replace("</head>", `    ${extraHead}\n  </head>`);

  // Progressive SSR fallback HTML inside #root (cleanly replaced by React client mount)
  if (seo.ssrHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${seo.ssrHtml}</div>`);
  }

  return html;
}

export async function generateSitemapXml(req = null) {
  const siteUrl = getSiteOrigin(req);
  const urls = [];

  const nowIso = new Date().toISOString().split("T")[0];
  const staticRoutes = [
    { loc: "/", changefreq: "daily", priority: "1.0", lastmod: nowIso },
    { loc: "/shop", changefreq: "daily", priority: "0.9", lastmod: nowIso },
    { loc: "/about", changefreq: "monthly", priority: "0.7", lastmod: nowIso },
    { loc: "/journal", changefreq: "weekly", priority: "0.8", lastmod: nowIso },
    { loc: "/contact", changefreq: "monthly", priority: "0.6", lastmod: nowIso },
    { loc: "/privacy-policy", changefreq: "yearly", priority: "0.4", lastmod: nowIso },
    { loc: "/refund-policy", changefreq: "yearly", priority: "0.4", lastmod: nowIso },
    { loc: "/shipping-policy", changefreq: "yearly", priority: "0.4", lastmod: nowIso },
    { loc: "/terms-of-service", changefreq: "yearly", priority: "0.4", lastmod: nowIso },
  ];
  urls.push(...staticRoutes);

  let categories = CATEGORIES_SEED;
  let products = PRODUCTS_CATALOG.filter((p) => p.isActive);

  if (isDBReady()) {
    const [dbCats, dbProds] = await Promise.all([
      Category.find({ isActive: true }).select("slug updatedAt").lean(),
      Product.find({ isActive: true }).select("slug updatedAt").lean(),
    ]);
    categories = dbCats;
    products = dbProds;
  }

  for (const cat of categories) {
    urls.push({
      loc: `/categories/${cat.slug}`,
      changefreq: "weekly",
      priority: "0.8",
      lastmod: cat.updatedAt ? new Date(cat.updatedAt).toISOString().split("T")[0] : nowIso,
    });
  }

  for (const prod of products) {
    urls.push({
      loc: `/products/${prod.slug}`,
      changefreq: "weekly",
      priority: "0.9",
      lastmod: prod.updatedAt ? new Date(prod.updatedAt).toISOString().split("T")[0] : nowIso,
    });
  }

  for (const art of JOURNAL_ARTICLES) {
    urls.push({
      loc: `/journal/${art.slug}`,
      changefreq: "monthly",
      priority: "0.7",
      lastmod: art.updatedAt || nowIso,
    });
  }

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(`${siteUrl}${u.loc}`)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;
}

export function generateRobotsTxt(req = null) {
  const siteUrl = getSiteOrigin(req);
  return `User-agent: *
Allow: /
Allow: /categories/
Allow: /products/
Allow: /journal/
Disallow: /api/
Disallow: /admin
Disallow: /checkout
Disallow: /account
Disallow: /orders
Disallow: /wishlist
Disallow: /cart

Sitemap: ${siteUrl}/sitemap.xml
`;
}

export async function generateMerchantFeedXml(req = null) {
  const siteUrl = getSiteOrigin(req);
  const businessConfig = getBusinessConfig();
  const threshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
  const stdShip = businessConfig?.shipping?.standardShippingChargeInr ?? 49;

  let products = PRODUCTS_CATALOG.filter((p) => p.isActive);
  if (isDBReady()) {
    products = await Product.find({ isActive: true }).lean();
  }

  const items = products
    .filter((p) => p.primaryImage && p.sku)
    .map((p) => {
      const link = `${siteUrl}/products/${p.slug}`;
      const availability = p.stockQuantity > 0 ? "in_stock" : "out_of_stock";
      const regPrice = Number(p.regularPrice || p.salePrice || 0);
      const salePrice = Number(p.salePrice || regPrice);
      const hasDiscount = regPrice > salePrice && salePrice > 0;
      const shipCost = salePrice >= threshold ? 0 : stdShip;
      const additionalImg = (p.galleryImages || []).find((img) => img && img !== p.primaryImage);

      return `    <item>
      <g:id>${escapeXml(p.sku)}</g:id>
      <g:title>${escapeXml(p.seoTitle ? p.seoTitle.split("|")[0].trim() : p.name)}</g:title>
      <g:description>${escapeXml(p.seoDescription || p.shortDescription || p.fullDescription)}</g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(p.primaryImage)}</g:image_link>
      ${additionalImg ? `<g:additional_image_link>${escapeXml(additionalImg)}</g:additional_image_link>` : ""}
      <g:availability>${availability}</g:availability>
      <g:price>${regPrice.toFixed(2)} INR</g:price>
      ${hasDiscount ? `<g:sale_price>${salePrice.toFixed(2)} INR</g:sale_price>` : ""}
      <g:brand>Tatsam Ayurved</g:brand>
      <g:condition>new</g:condition>
      <g:mpn>${escapeXml(p.sku)}</g:mpn>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>Health &amp; Beauty &gt; Health Care &gt; Fitness &amp; Nutrition &gt; Vitamins &amp; Supplements</g:google_product_category>
      <g:product_type>${escapeXml(p.categoryName)}</g:product_type>
      <g:custom_label_0>${escapeXml(p.isCombo ? "combo" : p.isBestseller ? "bestseller" : p.categorySlug || "ayurveda")}</g:custom_label_0>
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Standard Domestic Shipping</g:service>
        <g:price>${shipCost.toFixed(2)} INR</g:price>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Tatsam Ayurved Product Catalog</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Active Ayurvedic formulations and value combos by Tatsam Ayurved</description>
${items}
  </channel>
</rss>`;
}
