# Tatsam Ayurved – Architecture & Performance Audit

**Audit Scope:** Full inspection of `server/`, `src/` (storefront), `admin/`, database schemas, caching, security controls, bundle efficiency, and Hostinger + Vercel deployment architecture.

**Baseline Snapshot (Pre-Refactor):**
- Storefront `dist/` size: **5.3 MB** (`public/images/`: **4.8 MB** across WebP galleries; JS/CSS ~500 KB)
- Raw `assets/` folder: **527 MB** (must remain untracked/excluded from production deployments and client builds)
- API baseline latency (local Express, uncached static fallback): `/api/health` avg **0.62 ms**, `/api/products?limit=20` avg **0.42 ms**, `/api/categories` avg **0.19 ms**
- Structural issue: Frontend (`src/`, `public/`, `index.html`, `vite.config.js`), backend (`server/`), and scripts (`scripts/`) were mixed in repository root alongside `admin/`.

---

## 1. Identified Bottlenecks & Vulnerabilities

| ID | Category | Current Problem | Impact | Priority | Fix Implemented |
|----|----------|-----------------|--------|----------|-----------------|
| **AUD-01** | Project Structure | Root directory mixes `src/`, `public/`, `index.html`, `server/`, and `admin/`, complicating independent Vercel (`admin/`) and Hostinger (`server/` + `client/`) builds. | Build coupling; `server/` imported `../src/data/productsCatalog.js` directly. | **P0** | Split cleanly into `server/`, `client/`, and `admin/` with zero cross-coupling (`server/` has its own `package.json`, `data/`, and `config/`). |
| **AUD-02** | Inventory Race Condition | `server/routes/orders.js` checks `prod.stockQuantity < qty` in JS before updating stock non-atomically (`$inc` without `$gte`). | Concurrent checkouts can oversell stock below 0. | **P0** | Replace with atomic conditional decrement (`findOneAndUpdate({ _id, isActive: true, stockQuantity: { $gte: qty } }, { $inc: { stockQuantity: -qty } })`) plus compensating rollback if a multi-item order fails mid-way. |
| **AUD-03** | Duplicate Order & Webhook Replay | Order creation has no `idempotencyKey`; no verified Razorpay webhook endpoint exists to handle async payment capture idempotently. | Double-clicks or payment retries can create duplicate orders. | **P0** | Add sparse unique `idempotencyKey` on `Order`, dedicated `WebhookEvent` deduplication model, and timing-safe `POST /api/orders/razorpay/webhook`. |
| **AUD-04** | Monolithic Route Handlers | Validation, business logic, Mongoose queries, and HTTP response formatting live inside `routes/*.js`. | Difficult to test, duplicate logic across routes, tight coupling. | **P0** | Refactor `server/` into **Routes -> Validators -> Controllers -> Services -> Repositories/Models -> MongoDB Atlas**. |
| **AUD-05** | Missing Security Controls | No rate limiting on auth/admin/order endpoints, no NoSQL injection (`$` / `.` operator) stripping, no strict request timeout or payload bounds enforcement, weak dev JWT secret fallback without production warning/guard. | Susceptible to brute-force login, operator injection (`{"email": {"$ne": ""}}`), and slow hangs. | **P1** | Add custom lightweight zero-bloat security middleware (`sanitizeInput`, `rateLimit` sliding window for auth/orders/admin, extended security headers, request timeouts, safe JWT config). |
| **AUD-06** | Unbounded Arrays & Missing Compound Indexes | `Inventory.history` and `Shipment.history` grow unboundedly via `$push`; `Order` and `Product` miss compound indexes matching filter+sort patterns. | Document growth hits 16 MB BSON risk over time; full collection scans on sorted catalog & admin order tables. | **P1** | Add `$slice` caps (`-50` on Inventory, `-30` on Shipment), add compound indexes (`{ isActive: 1, categorySlug: 1 }`, `{ isActive: 1, isBestseller: -1, createdAt: -1 }`, `{ user: 1, createdAt: -1 }`, `{ orderStatus: 1, createdAt: -1 }`). |
| **AUD-07** | Heavy Payloads & Un-paginated Admin Lists | `GET /api/products` returns full `fullDescription`, `specifications`, `ingredients`, and `galleryImages` for grid listings; `GET /api/admin/orders`, `shipments`, and `inventory` lack pagination. | Oversized JSON payloads on catalog grids and high RAM usage in Admin as orders grow. | **P1** | Add `.select()` list projection on `/api/products` (lightweight card fields) vs full document on `/api/products/:slug`; paginate admin `orders`, `products`, `inventory`, `shipments` (`page`, `limit`). |
| **AUD-08** | Missing HTTP Caching & Invalidation | Public read-only endpoints (`/api/categories`, `/api/products`, `/api/products/:slug`, `/api/config/business`) omit `Cache-Control` / `ETag` or server-side catalog version invalidation. | Repeated browser/CDN roundtrips on catalog data. | **P1** | Add lightweight `ETag` + `Cache-Control: public, max-age=60, stale-while-revalidate=300` on public catalog (`private, no-store` on auth/orders/admin), plus in-process catalog version epoch bumped automatically on Admin writes. |
| **AUD-09** | Frontend Duplicate Fetching & Re-renders | `StoreContext.jsx` lacks request deduplication; `ProductCard` inline JSX re-renders unnecessarily when cart updates. | Extra re-renders during cart quantity edits and duplicate concurrent catalog calls. | **P2** | Deduplicate in-flight GET calls in `client/src/services/api.js` (short TTL + versioned invalidation), memoize `ProductCard`, keep `fetchPriority="high"` strictly on above-fold hero and `loading="lazy"` below fold. |
| **AUD-10** | Lifecycle & Observability | `server/index.js` lacks graceful `SIGTERM`/`SIGINT` shutdown (`mongoose.connection.close`), response-time header, and request timeout guards. | Abrupt restarts can leave half-closed connections. | **P2** | Add response timing middleware (`X-Response-Time`), `server.requestTimeout = 15000`, health diagnostics (`uptimeSec`, `memoryMB`, `dbState`), and graceful shutdown hooks. |

---

## 2. Target 3-Folder Modular Monolith Architecture

```
freee/
├── client/                  # Customer React + Vite storefront (Hostinger build output -> client/dist)
│   ├── public/images/       # Pre-optimized WebP product/brand images
│   ├── src/
│   │   ├── components/      # Memoized ProductCard, lazy Drawers, PDP, Homepage sections
│   │   ├── config/          # business.config.json
│   │   ├── context/         # StoreContext.jsx
│   │   ├── data/            # homepageData.js, productsCatalog.js (client fallback)
│   │   ├── pages/           # ShopPage, CheckoutPage, AccountPage, PolicyPages
│   │   └── services/        # Deduplicated api.js
│   ├── package.json
│   └── vite.config.js
├── admin/                   # Standalone Admin React + Vite app (Vercel Hobby deployment)
│   ├── src/
│   │   ├── App.jsx          # 7 modules: Dashboard, Products, Categories, Inventory, Orders, Shipping, Partners
│   │   └── services/        # adminApi.js (VITE_API_BASE_URL -> Hostinger API)
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/                  # Single deployable Node.js + Express backend (Hostinger Premium Node.js)
│   ├── config/              # env.js, db.js, business.config.json
│   ├── controllers/         # HTTP layer (catalog, auth, orders, admin)
│   ├── data/                # Seed catalog data (self-contained, zero dependency on client/)
│   ├── middleware/          # auth.js, rateLimit.js, sanitize.js, timing.js, errorHandler.js, cache.js
│   ├── models/              # 9 optimized Mongoose schemas + compound indexes
│   ├── repositories/        # Focused Mongoose data access & atomic stock/order ops
│   ├── routes/              # Clean Express routers
│   ├── scripts/             # seedProducts.js
│   ├── services/            # Business logic (auth, catalog, order/stock, payment/razorpay, admin)
│   ├── tests/               # Node test suite (unit, integration, security)
│   ├── validators/          # Input & state transition validation (zero heavy library bloat)
│   ├── index.js
│   └── package.json
├── assets/                  # Original raw source photos (untouched, excluded from deploys)
└── docs/                    # ASSET_PRODUCT_MAPPING.md, PENDING_BUSINESS_CONFIRMATIONS.md, ARCHITECTURE_AUDIT.md, DATABASE_DESIGN.md, PERFORMANCE_REPORT.md
```

---

## 3. Hosting Allocation Strategy (Hostinger + Vercel)
1. **Customer Website + Backend API -> Hostinger Premium Node.js Web App** (`server/` serves `client/dist/` statically with immutable asset headers, compression, and `/api/*` endpoints connected to MongoDB Atlas).
2. **Admin Panel -> Vercel Hobby Free Plan** (`admin/` deployed as pure static SPA; `VITE_API_BASE_URL` points to Hostinger domain with strict `CORS_ORIGINS` allowlist on Express). Zero Vercel serverless functions used.
3. **Database & Media** -> MongoDB Atlas (`maxPoolSize: 10`, lean projections) + pre-optimized static WebP assets (Cloudinary optional only when Admin uploads new SKUs later).
