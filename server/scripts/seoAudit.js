import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../app.js";
import { connectDB, disconnectDB } from "../config/db.js";
import { ENV } from "../config/env.js";
import { PRODUCTS_CATALOG, CATEGORIES_SEED } from "../data/productsCatalog.js";
import { JOURNAL_ARTICLES } from "../data/journalData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");
const distDir = path.join(rootDir, "client/dist");

if (!fs.existsSync(path.join(distDir, "index.html"))) {
  console.error("ERROR: client/dist/index.html missing. Run `npm run build` before `npm run seo:audit`.");
  process.exit(1);
}

function extractTag(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : "";
}

function extractAllJsonLd(html) {
  const blocks = [];
  const regex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    blocks.push(JSON.parse(match[1]));
  }
  return blocks;
}

async function runAudit() {
  if (ENV.MONGODB_URI) {
    await connectDB();
  }
  const app = createApp({ distDir });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const seenTitles = new Map();
  const seenCanonicals = new Set();

  try {
    // 1. Public indexable routes check
    const publicRoutes = [
      "/",
      "/shop",
      "/about",
      "/journal",
      "/contact",
      "/privacy-policy",
      "/refund-policy",
      "/shipping-policy",
      "/terms-of-service",
      ...CATEGORIES_SEED.filter((c) => c.isActive).map((c) => `/categories/${c.slug}`),
      ...PRODUCTS_CATALOG.filter((p) => p.isActive).map((p) => `/products/${p.slug}`),
      ...JOURNAL_ARTICLES.map((a) => `/journal/${a.slug}`),
    ];

    for (const route of publicRoutes) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 OK for ${route}, got ${res.status}`);
      const html = await res.text();

      const title = extractTag(html, /<title>([\s\S]*?)<\/title>/i);
      const desc = extractTag(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
      const canonical = extractTag(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
      const robots = extractTag(html, /<meta\s+name="robots"\s+content="([^"]*)"/i);
      const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];

      assert.ok(title.length >= 15, `Missing/short title on ${route}: ${title}`);
      assert.ok(desc.length >= 30, `Missing/short meta description on ${route}: ${desc}`);
      assert.ok(canonical.startsWith("https://"), `Canonical must be absolute HTTPS on ${route}: ${canonical}`);
      assert.ok(!robots.includes("noindex"), `Public route ${route} accidentally marked noindex (${robots})`);
      assert.equal(h1Matches.length, 1, `Expected strictly 1 <h1> on ${route}, found ${h1Matches.length}`);

      assert.ok(!seenTitles.has(title), `Duplicate <title> "${title}" shared by ${seenTitles.get(title)} and ${route}`);
      seenTitles.set(title, route);
      assert.ok(!seenCanonicals.has(canonical), `Duplicate canonical "${canonical}" on ${route}`);
      seenCanonicals.add(canonical);

      const schemas = extractAllJsonLd(html);
      for (const s of schemas) {
        const serialized = JSON.stringify(s);
        assert.doesNotMatch(serialized, /aggregateRating/i, `Fake aggregateRating found on ${route}`);
        assert.doesNotMatch(serialized, /"gtin"/i, `Unverified GTIN found on ${route}`);
      }

      if (route.startsWith("/products/")) {
        const slug = route.replace("/products/", "");
        const prod = PRODUCTS_CATALOG.find((p) => p.slug === slug);
        const prodSchema = schemas.find((s) => s["@type"] === "Product");
        assert.ok(prodSchema, `Missing Product JSON-LD on ${route}`);
        assert.equal(prodSchema.offers?.price, String(prod.salePrice), `Schema price mismatch on ${route}`);
        assert.equal(prodSchema.offers?.priceCurrency, "INR");
        assert.ok(html.includes(prod.name), `Initial HTML missing product name on ${route}`);
        assert.ok(html.includes(`₹${prod.salePrice}`), `Initial HTML missing product price on ${route}`);
      }
    }

    // 2. Private routes must carry noindex, nofollow
    for (const privRoute of ["/checkout", "/account", "/orders", "/wishlist"]) {
      const res = await fetch(`${baseUrl}${privRoute}`);
      assert.equal(res.status, 200);
      const xRobots = res.headers.get("x-robots-tag") || "";
      const html = await res.text();
      assert.ok(xRobots.includes("noindex"), `Private route ${privRoute} missing X-Robots-Tag: noindex`);
      assert.match(html, /content="noindex, nofollow"/i, `Private route ${privRoute} missing noindex meta`);
    }

    // 3. Unknown product/category/article routes must return true 404 (no soft 404)
    for (const missingRoute of [
      "/products/does-not-exist-tatsam",
      "/categories/non-existent-cat",
      "/journal/non-existent-guide",
      "/unknown-broken-url",
    ]) {
      const res = await fetch(`${baseUrl}${missingRoute}`);
      assert.equal(res.status, 404, `Soft 404 detected: ${missingRoute} returned ${res.status}`);
    }

    // 4. www -> canonical 301 redirect check (via node:http so Host header isn't stripped by fetch)
    const wwwRes = await new Promise((resolve, reject) => {
      const r = http.get(
        {
          hostname: "127.0.0.1",
          port,
          path: "/shop",
          headers: { Host: "www.tatsumayurveda.com" },
        },
        (resp) => {
          resp.resume();
          resolve({ status: resp.statusCode, location: resp.headers.location || "" });
        }
      );
      r.on("error", reject);
    });
    assert.equal(wwwRes.status, 301, `Expected 301 redirect on www host, got ${wwwRes.status}`);
    assert.match(wwwRes.location, /^https:\/\/tatsumayurveda\.com\/shop/);

    // 5. robots.txt, sitemap.xml, and Google Merchant feed validation
    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    assert.match(robotsTxt, /Disallow:\s*\/checkout/);
    assert.match(robotsTxt, /Sitemap:\s*https:\/\/tatsumayurveda\.com\/sitemap\.xml/);

    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.doesNotMatch(sitemapXml, /\/checkout|\/account|\/admin|\/wishlist|\/orders/);
    for (const p of PRODUCTS_CATALOG.filter((x) => x.isActive)) {
      assert.ok(sitemapXml.includes(`/products/${p.slug}`), `Active product ${p.slug} missing from sitemap.xml`);
    }

    const feedRes = await fetch(`${baseUrl}/feeds/google-merchant-center.xml`);
    assert.equal(feedRes.status, 200);
    const feedXml = await feedRes.text();
    for (const p of PRODUCTS_CATALOG.filter((x) => x.isActive)) {
      assert.ok(feedXml.includes(`<g:id>${p.sku}</g:id>`), `Active SKU ${p.sku} missing from Merchant feed`);
    }

    console.log(
      `SEO AUDIT PASSED: ${publicRoutes.length} public pages verified (unique titles/canonicals/1-H1/JSON-LD), 4 private routes noindexed, 4 missing routes returned 404, 301 www redirect passed, sitemap & Google Merchant feed verified.`
    );
  } finally {
    await new Promise((res) => server.close(res));
    if (ENV.MONGODB_URI) {
      await disconnectDB();
    }
  }
}

runAudit().catch((err) => {
  console.error("SEO AUDIT FAILED:", err);
  process.exit(1);
});
