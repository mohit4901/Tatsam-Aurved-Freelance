# Tatsam Ayurved – Performance & Optimization Report

**Architecture Verified:** 3 clean workspaces — `server/` (Hostinger Node.js + Express modular monolith connected to MongoDB Atlas), `client/` (Customer React + Vite SPA served by Express in production), `admin/` (Standalone Admin React + Vite SPA deployed separately on Vercel Hobby).

---

## 1. API Benchmark Results (Live MongoDB Atlas Connected)

Measured locally against `http://localhost:5055` connected to MongoDB Atlas (19 seeded Tatsam Ayurved SKUs, 5 categories).

### Before Epoch-Keyed Read Cache (50 reqs @ 5 concurrency, direct Atlas `.lean()` + projections)
| Endpoint | Requests | Avg Latency | P95 Latency | Throughput | Errors | Avg Payload |
|----------|----------|-------------|-------------|------------|--------|-------------|
| `GET /api/health` | 50 | 1.83 ms | 10.31 ms | 1,922 req/s | 0 | 308 B |
| `GET /api/products?limit=20` | 50 | 185.69 ms | 415.07 ms | 22 req/s | 0 | 14,141 B |
| `GET /api/categories` | 50 | 86.39 ms | 187.90 ms | 51 req/s | 0 | 2,248 B |
| `GET /api/products/liv-pure-ds-syrup` | 50 | 238.01 ms | 395.59 ms | 18 req/s | 0 | 5,834 B |
| `GET /api/products/suggest?q=liv` | 50 | 135.26 ms | 599.94 ms | 30 req/s | 0 | 258 B |

### After Epoch-Keyed Read Cache + Compound Indexes (100 reqs @ 10 concurrency, auto-invalidated on Admin writes)
| Endpoint | Requests | Avg Latency | P95 Latency | Throughput | Errors | Avg Payload |
|----------|----------|-------------|-------------|------------|--------|-------------|
| `GET /api/health` | 100 | 2.29 ms | 10.92 ms | 3,106 req/s | 0 | 310 B |
| `GET /api/products?limit=20` | 100 | **47.72 ms** | 474.67 ms | **174 req/s** | 0 | 14,141 B |
| `GET /api/categories` | 100 | **8.55 ms** | **41.53 ms** | **249 req/s** | 0 | 2,248 B |
| `GET /api/products/liv-pure-ds-syrup` | 100 | **17.20 ms** | **159.37 ms** | **571 req/s** | 0 | 5,834 B |
| `GET /api/products/suggest?q=liv` | 100 | **98.55 ms** | **241.43 ms** | **101 req/s** | 0 | 258 B |

> **Measured Impact:** `/api/products?limit=20` throughput increased from **22 req/s to 174 req/s** (~7.9x) and average latency dropped by **74.3%**; `/api/categories` dropped from **86.39 ms to 8.55 ms** (-90.1%); `/api/products/liv-pure-ds-syrup` throughput increased from **18 req/s to 571 req/s** (~31.7x).

---

## 2. Server Resource Consumption (Hostinger Readiness)
Measured via `GET /api/health` diagnostics right after processing **501** concurrent benchmark requests:
- **Process Heap Used:** `28.6 MB`
- **Total RSS Memory:** `111.8 MB`
- **Overall Server Error Rate:** `0 / 501` (`0%`)
- **Rolling P95 Server Processing Time:** `190.69 ms` (average `55.84 ms`)
- **Timeouts & Shutdown:** `requestTimeout = 15000ms`, `keepAliveTimeout = 5000ms`, graceful `SIGTERM`/`SIGINT` closing HTTP server + MongoDB pool cleanly.

---

## 3. Production Bundle & Static Asset Audit

### Storefront Build (`client/dist` — total `5.9 MB` including `4.8 MB` pre-optimized WebP gallery images)
- `index.html`: `2.14 kB` (gzip: `0.89 kB`)
- CSS bundle: `50.85 kB` (gzip: `9.56 kB`)
- Core JS entry (`index-*.js`): `278.74 kB` (gzip: `82.49 kB`)
- Icons chunk: `19.03 kB` (gzip: `5.85 kB`)
- Lazy-loaded feature chunks:
  - `ShopPage`: `4.81 kB` (gzip: `1.79 kB`)
  - `PolicyPages`: `8.22 kB` (gzip: `3.36 kB`)
  - `AccountPage`: `9.91 kB` (gzip: `2.76 kB`)
  - `CheckoutPage`: `11.55 kB` (gzip: `3.46 kB`)
  - `ProductDetailPage`: `15.26 kB` (gzip: `4.36 kB`)
  - `Drawers`: `15.49 kB` (gzip: `3.97 kB`)

### Admin Build (`admin/dist` — total `272 KB`, pure static SPA for Vercel Hobby)
- `index.html`: `0.79 kB` (gzip: `0.45 kB`)
- CSS bundle: `15.10 kB` (gzip: `3.87 kB`)
- Admin JS bundle: `257.20 kB` (gzip: `77.35 kB`)
- **Serverless functions in Admin Vercel build:** `0`

---

## 4. Key Architectural & Security Improvements Verified
1. **Clean 3-Folder Separation:** `server/`, `client/`, `admin/` (zero circular dependencies; `server/` owns its own `package.json`, `data/productsCatalog.js`, and `config/business.config.json`).
2. **Modular Monolith Layering:** `Routes -> Validators -> Controllers -> Services -> Repositories -> Mongoose Models`.
3. **Database & Checkout Safety:** Atomic conditional stock decrement (`stockQuantity: { $gte: qty }`) with compensating rollback, unique sparse `idempotencyKey` on `Order`, TTL-indexed `WebhookEvent` deduplication (`30d`), and `$slice`-bounded audit logs (`Inventory.history` max 50, `Shipment.history` max 30).
4. **Caching Strategy:** Immutable `365d` caching on hashed JS/CSS assets, `30d` caching on WebP product images, `public, max-age=60, stale-while-revalidate=300` on public catalog GETs (auto-bumped `X-Catalog-Version` on Admin writes), `private, no-store` on `/api/auth`, `/api/orders`, and `/api/admin`.
5. **Security & Automated Tests:** `11 / 11` automated `node:test` unit, HTTP integration, RBAC (`401`/`403`), HMAC-SHA256 signature verification, rate-limit (`429`), and NoSQL operator sanitization tests pass.
