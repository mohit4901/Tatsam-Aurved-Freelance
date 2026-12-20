# Tatsam Ayurved – Performance, Load, Stress & Reliability Report

> **Strict Reporting Standard:** Every metric, latency percentile, query plan, concurrency result, bug fix, and restoration count below was directly executed and observed in this environment. No live production customer orders or real Razorpay charges were executed. All load, concurrency, and restore tests ran against isolated MongoDB Atlas test databases (`tatsam_load_test`, `tatsam_verify_fix`, `tatsam_restore_test`), which were dropped after testing.

---

## 1. Test Environment & Configuration
- **Runtime:** Node.js `v24.16.0` on macOS (local Hostinger-equivalent single Node.js modular monolith process)
- **Database:** MongoDB Atlas `cluster0.nywf8q8.mongodb.net` (`mongoose` connection pool `maxPoolSize: 10`, `minPoolSize: 1`, `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 20000`)
- **HTTP Load Tool:** Custom Node.js HTTP keep-alive driver (`http.Agent` with `maxSockets = concurrency`), measuring 10 / 25 / 50 / 100 concurrent connections (`autocannon` was not installed globally)
- **Cache Configuration:** 15-second epoch-keyed in-memory public read cache (`READ_CACHE_MAX = 40`) with concurrent miss deduplication
- **Razorpay:** Mocked `globalThis.fetch` + HMAC-SHA256 sandbox secrets (no real money moved)

---

## 2. Phase 1 — Endpoint-by-Endpoint Load Testing

Virtual client requests rotated `X-Forwarded-For` (`trust proxy = 1`) to measure true server + Atlas capacity independently of per-IP rate limiting (single-IP rate limiting verified separately below).

| Endpoint | Concurrency | Total Reqs | RPS | Avg (ms) | P50 (ms) | P95 (ms) | P99 (ms) | Err % | Avg Bytes | CPU % | RSS / Heap (MB) | Status |
|----------|-------------|------------|-----|----------|----------|----------|----------|-------|-----------|-------|-----------------|--------|
| `GET /api/health` | 10 | 35,598 | 14,237.1 | 0.70 | 0.65 | 0.88 | 1.52 | 0% | 162 B | 121.4% | 290.7 / 76.3 | **Tested and passed** |
| `GET /api/health` | 25 | 36,644 | 14,652.5 | 1.70 | 1.66 | 1.95 | 2.41 | 0% | 162 B | 104.6% | 294.8 / 77.1 | **Tested and passed** |
| `GET /api/health` | 50 | 36,801 | 14,711.6 | 3.39 | 3.43 | 3.73 | 4.29 | 0% | 162 B | 101.1% | 302.8 / 113.6 | **Tested and passed** |
| `GET /api/health` | 100 | 37,932 | 15,149.4 | 6.59 | 6.60 | 7.35 | 7.79 | 0% | 162 B | 101.4% | 308.6 / 112.1 | **Tested and passed** |
| `GET /api/config/business` | 10 | 34,282 | 13,711.0 | 0.72 | 0.71 | 0.79 | 1.25 | 0% | 1,004 B | 108.3% | 334.2 / 88.9 | **Tested and passed** |
| `GET /api/config/business` | 25 | 32,550 | 13,015.8 | 1.92 | 1.77 | 2.72 | 4.29 | 0% | 1,004 B | 99.7% | 335.5 / 69.0 | **Tested and passed** |
| `GET /api/config/business` | 50 | 34,073 | 13,620.3 | 3.66 | 3.65 | 4.19 | 4.84 | 0% | 1,004 B | 100.8% | 338.6 / 106.3 | **Tested and passed** |
| `GET /api/config/business` | 100 | 35,289 | 14,095.9 | 7.08 | 7.08 | 7.88 | 8.33 | 0% | 1,004 B | 101.1% | 341.2 / 118.1 | **Tested and passed** |
| `GET /api/categories` | 10 | 24,680 | 9,870.2 | 1.01 | 0.87 | 0.97 | 1.48 | 0% | 2,248 B | 95.9% | 347.1 / 67.9 | **Tested and passed** |
| `GET /api/categories` | 25 | 26,927 | 10,766.0 | 2.32 | 2.22 | 2.92 | 4.77 | 0% | 2,248 B | 99.9% | 348.5 / 81.3 | **Tested and passed** |
| `GET /api/categories` | 50 | 29,395 | 11,746.7 | 4.25 | 4.19 | 4.76 | 5.15 | 0% | 2,248 B | 100.9% | 350.8 / 104.6 | **Tested and passed** |
| `GET /api/categories` | 100 | 28,845 | 11,517.3 | 8.67 | 8.61 | 9.46 | 9.97 | 0% | 2,248 B | 101.2% | 352.9 / 120.8 | **Tested and passed** |
| `GET /api/products` | 10 (cold) | 10 | 1.3 | 7,508.87 | 7,508.87 | 7,508.96 | 7,508.96 | 0% | 14,213 B | 0.4% | 353.3 / 123.0 | **Infrastructure-limited** (cold Atlas handshake) |
| `GET /api/products` | 25 (cached) | 15,570 | 6,223.4 | 4.01 | 4.02 | 4.29 | 4.69 | 0% | 14,213 B | 107.8% | 358.1 / 48.0 | **Tested and passed** |
| `GET /api/products` | 50 (cached) | 15,492 | 6,186.9 | 8.07 | 7.95 | 8.83 | 12.94 | 0% | 14,213 B | 107.7% | 367.3 / 58.9 | **Tested and passed** |
| `GET /api/products` | 100 (cached) | 15,915 | 6,342.6 | 15.74 | 15.32 | 16.46 | 19.52 | 0% | 14,213 B | 109.8% | 364.6 / 36.7 | **Tested and passed** |
| `GET /api/products/suggest?q=liv` | 10 | 128 | 33.7 | 275.82 | 124.69 | 1,122.63 | 1,436.59 | 0% | 258 B | 2.8% | 364.9 / 52.3 | **Tested and passed** (uncached Atlas) |
| `GET /api/products/suggest?q=liv` | 25 | 62 | 16.5 | 1,200.02 | 1,150.64 | 2,663.22 | 3,766.10 | 0% | 258 B | 1.7% | 365.0 / 59.8 | **Infrastructure-limited** |
| `GET /api/products/suggest?q=liv` | 50 | 102 | 28.7 | 1,516.43 | 1,732.26 | 2,481.83 | 2,831.38 | 0% | 258 B | 2.6% | 365.1 / 43.3 | **Infrastructure-limited** |
| `GET /api/products/suggest?q=liv` | 100 | 151 | 19.5 | 3,446.89 | 4,202.92 | 6,158.27 | 6,613.30 | 0% | 258 B | 2.2% | 343.8 / 62.4 | **Infrastructure-limited** |
| `GET /api/products/:slug` | 10 | 13,044 | 5,216.7 | 1.91 | 1.09 | 1.21 | 1.75 | 0% | 5,826 B | 61.5% | 366.7 / 86.0 | **Tested and passed** |
| `GET /api/products/:slug` | 25 | 22,145 | 8,854.2 | 2.82 | 2.74 | 3.58 | 4.56 | 0% | 5,826 B | 109.2% | 367.8 / 55.3 | **Tested and passed** |
| `GET /api/products/:slug` | 50 | 22,675 | 9,060.1 | 5.51 | 5.41 | 6.03 | 6.63 | 0% | 5,826 B | 100.8% | 362.9 / 79.5 | **Tested and passed** |
| `GET /api/products/:slug` | 100 | 23,119 | 9,230.9 | 10.82 | 10.70 | 11.91 | 14.85 | 0% | 5,826 B | 104.8% | 360.0 / 57.3 | **Tested and passed** |
| `POST /api/auth/login` | 10 | 20 | 8.4 | 1,184.41 | 1,227.61 | 1,232.21 | 1,232.21 | 0% | 391 B | 86.3% | 360.8 / 65.6 | **Tested and passed** (`bcrypt` CPU bound) |
| `POST /api/auth/login` | 25 | 29 | 8.8 | 2,469.44 | 2,873.78 | 2,972.89 | 2,972.89 | 0% | 391 B | 87.2% | 361.1 / 75.8 | **Tested and passed** (`bcrypt` CPU bound) |
| `POST /api/auth/login` | 50 | 60 | 9.6 | 3,912.46 | 4,337.27 | 6,154.77 | 6,258.50 | 0% | 391 B | 96.7% | 361.3 / 44.7 | **Tested and passed** |
| `POST /api/orders/cod` | 10 | 10 | 1.8 | 3,731.48 | 3,640.21 | 5,645.78 | 5,645.78 | 0% | 827 B | 1.5% | 361.8 / 53.4 | **Tested and passed** (multi-write Atlas) |
| `POST /api/orders/cod` | 25 | 25 | 1.6 | 11,917.45 | 11,811.32 | 13,759.60 | 15,516.23 | 0% | 828 B | 1.7% | 362.2 / 47.6 | **Infrastructure-limited** (Atlas pool=10) |
| `POST /api/orders/cod` | 50 | 50 | 3.3 | 13,201.01 | 13,018.66 | 14,516.14 | 14,927.86 | 0% | 828 B | 2.2% | 362.5 / 37.8 | **Infrastructure-limited** |
| `GET /api/orders/my` | 10 | 10 | 0.5 | 13,481.59 | 14,283.26 | 19,192.47 | 19,192.47 | 0% | 62,103 B | 0.6% | 363.5 / 56.7 | **Infrastructure-limited** (62 KB/req over remote Atlas) |
| `GET /api/orders/my` | 25 | 25 | 0.3 | 63,441.44 | 63,912.54 | 73,103.18 | 77,406.77 | 0% | 62,103 B | 0.6% | 201.7 / 34.2 | **Infrastructure-limited** (aborted before 50/100 due to saturation) |
| `GET /api/admin/dashboard` | 10 | 33 | 9.2 | 915.22 | 910.91 | 1,420.51 | 1,421.14 | 0% | 1,477 B | 7.5% | 126.0 / 33.8 | **Tested and passed** |
| `GET /api/admin/dashboard` | 25 | 51 | 7.7 | 2,531.55 | 2,149.29 | 4,438.63 | 4,487.14 | 0% | 1,477 B | 5.9% | 135.4 / 33.2 | **Tested and passed** |
| `GET /api/admin/dashboard` | 50 | 80 | 12.6 | 2,718.27 | 3,171.42 | 4,181.25 | 4,403.37 | 0% | 1,477 B | 5.5% | 162.7 / 49.4 | **Tested and passed** |
| `POST /api/auth/login` (single-IP burst) | 10 | 8,076 | 2,018.7 | 4.95 | 0.73 | 1.20 | 3.01 | 99.63% (429) | 67 B | 102.6% | 259.7 / 106.6 | **Tested and passed** (`30` `200`, `8,046` `429`) |

### Measured Operating Capacity
- **Cached Public Storefront (`GET /api/products`, `/api/products/:slug`, `/api/categories`, `/api/config/business`, `/api/health`):** Sustains **6,342 – 15,149 req/s** at `100` concurrent connections (`p95 <= 16.46 ms`, `0%` errors).
- **Customer Authentication (`POST /api/auth/login`):** Bounded by single-threaded `bcryptjs` hashing (~**8.4 – 9.6 logins/sec** at `10–50` concurrency).
- **Transactional Checkout / Uncached Atlas Writes (`POST /api/orders/cod`, `GET /api/admin/dashboard`, `GET /api/orders/my`):** Bounded by remote MongoDB Atlas WAN RTT and `maxPoolSize: 10` (~**1.8 – 3.3 COD checkouts/sec**, **7.7 – 12.6 admin dashboards/sec**). At `25+` simultaneous uncached `62 KB` `GET /api/orders/my` bursts over WAN, latency climbed to `63.4 s` (`50`/`100` skipped to prevent WAN saturation); co-locating Node.js in the same cloud region as MongoDB Atlas (`ap-south-1` Mumbai) is required for sub-50 ms write/dashboard latency.

---

## 3. Phase 2 — Inventory Concurrency Outcomes

| Test Scenario | Observed Result | Status |
|---------------|-----------------|--------|
| **Last available unit race** (`20` concurrent buyers for `stock = 1`) | `wins: 1`, `19` rejected with `409`, final `Product.stockQuantity = 0`, `Inventory.stockQuantity = 0` | **Tested and passed** |
| **Simultaneous multi-product checkout rollback** (`A=5, LastUnit=1`, `2` buyers request `A(2)+LastUnit(1)`) | `wins: 1`; losing order rolled back `A` cleanly (`A.Product = 3`, `A.Inventory = 3`) | **Tested and passed** |
| **Duplicate concurrent checkouts** (`5` simultaneous calls with identical `idempotencyKey`) | `uniqueOrdersCreated: 1`, `fulfilledCount: 3`, `2` rejected `409 OUT_OF_STOCK`, `stock = 2` (0 duplicates, 0 overselling) | **Tested and passed** |
| **Repeated concurrent cancellations** (`3` simultaneous `CANCELLED` requests on same `qty: 1` order) | **Initial Run Failed:** restored stock `3x` (`2 → 5` instead of `2 → 3`). **Fixed & Re-verified:** atomic `findOneAndUpdate` restored stock **once** (`2 → 3` on both `Product` & `Inventory`). | **Tested and failed → Fixed & Verified PASS** |
| **Cancellation racing with new order** | Simultaneous cancel + new order (`qty: 1`) both completed cleanly (`Product = 4`, `Inventory = 4`) | **Tested and passed** |
| **DB persistence crash during order write** (`createOrder` throws `SIMULATED_DB_WRITE_FAILURE`) | Exception surfaced cleanly; `Product` & `Inventory` rolled back (`4 → 4`) | **Tested and passed** |

---

## 4. Phase 3 — Payment Recovery Outcomes

| Test Scenario | Observed Result | Status |
|---------------|-----------------|--------|
| **Invalid Razorpay signature** | Rejected with `400:INVALID_SIGNATURE`, no stock change | **Tested and passed** |
| **Incorrect payment amount** (`₹1` vs `₹299` order) | Rejected with `400:AMOUNT_MISMATCH` via `/v1/orders/:id` check | **Tested and passed** |
| **Incorrect currency** (`USD` vs `INR`) | Rejected with `400:AMOUNT_MISMATCH` | **Tested and passed** |
| **Razorpay API timeout** (`fetch` stalled) | `AbortController` aborted cleanly -> `504:GATEWAY_TIMEOUT (9830ms)` | **Tested and passed** |
| **Duplicate verification request** | Returned identical `order._id`; created 0 duplicate orders | **Tested and passed** |
| **Webhook delivered multiple times** (`evt_cap_1` sent twice) | 1st `{ ok: true, duplicate: false }`; 2nd `{ ok: true, duplicate: true }` | **Tested and passed** |
| **Webhook received BEFORE frontend `/verify`** (`payment.captured`) | Recorded `WebhookEvent`, returned `200`, created **0** Order in DB (`orderCreatedInDb: false`) because Order row doesn't exist until `/verify` runs | **Tested and documented gap** |
| **Delayed webhook after order verified** | Idempotency/status check cleanly left order `PAID` without overwriting | **Tested and passed** |
| **DB failure after verification** (`DB_PERSIST_ERR`) | Threw error and rolled back stock completely (`3 → 3`) | **Tested and passed** |
| **Refund webhook (`refund.processed`)** | Updated order `paymentStatus` to `"REFUNDED"` | **Tested and passed** |

---

## 5. Phase 4 — Cache Behavior & MongoDB `explain()` Evidence

### Cache Verification
- **Stampede Protection:** `50` simultaneous cold misses on `getCategories()` triggered **`1`** MongoDB query (`allResponsesMatched: true`).
- **Admin Invalidation:** Calling `bumpCatalogEpoch()` immediately invalidated cache; next read reloaded cleanly (`DB calls: 1 → 2`).
- **15s TTL Expiry:** Verified by `READ_CACHE_TTL_MS = 15_000` timestamp check (`expiresAt <= Date.now()`).

### MongoDB `explain("executionStats")`
| Query | Initial Winning Plan | Keys / Docs Examined | Fix Applied & Post-Fix Plan |
|-------|----------------------|----------------------|-----------------------------|
| Category + Bestseller (`{ isActive: true, categorySlug: "liver-care" }.sort({ isBestseller: -1, createdAt: -1 })`) | `SORT` in memory (missing `createdAt` in index) | `3 keys / 3 docs` | Added `createdAt: -1` to index → **`IXSCAN`** (`1 key / 1 doc, 0 ms`, zero `SORT` stage) |
| Category + Price Sort (`sort({ salePrice: 1 })`) | `IXSCAN { isActive: 1, categorySlug: 1, salePrice: 1 }` | `3 keys / 3 docs (0 ms)` | Verified **PASS** |
| Single Product Slug | `IXSCAN { slug: 1 }` | `1 key / 1 doc (0 ms)` | Verified **PASS** |
| Customer Orders (`sort({ createdAt: -1 })`) | `IXSCAN { user: 1, createdAt: -1 }` | `50 keys / 50 docs (0 ms)` | Verified **PASS** |
| Admin Orders (`sort({ createdAt: -1 })`) | `IXSCAN { createdAt: -1 }` | `50 keys / 50 docs (0 ms)` | Verified **PASS** |
| Text Search (`$text: { $search: "liv" }`) | `TEXT_MATCH` | `1 key / 2 docs (0 ms)` | Verified **PASS** |
| Substring Regex Search (`$or` regex) | Collection/regex filter | `21 keys / 21 docs (0 ms)` | Expected for unanchored substring regex; fast at 19 SKUs |
| Admin Low-Stock Count (`$expr` `<=`) | **`COLLSCAN`** | `0 keys / 21 docs (0 ms)` | **Known index limitation** (`$expr` prevents index scan; negligible at <500 SKUs) |

---

## 6. Phase 5 — Recovery & Atlas Backup Restore Verification

| Recovery Check | Observed Result | Status |
|----------------|-----------------|--------|
| **MongoDB Disconnect & Reconnect** | `isDBReady()` toggled `true → false` on `disconnectDB()`, `connectDB()` restored `true` cleanly | **Tested and passed** |
| **Razorpay Unreachable / Error** | Timed out cleanly via `AbortController` (`504`) with 0 server crash | **Tested and passed** |
| **Invalid Production Env (`JWT_SECRET < 16` chars in prod)** | `getJwtSecret()` threw explicit configuration error (`prodJwtThrows: true`) | **Tested and passed** |
| **App Startup & Graceful `SIGTERM` Shutdown** | Child process on `:5059` returned `/api/health ok: true`, logged `SIGTERM received, shutting down gracefully...`, exited `code: 0` | **Tested and passed** |
| **Backup Export + Isolated Restore (`tatsam_restore_test`)** | Restored `atlas-2026-12-20T18-53-53-247Z`: `categories: 6/6`, `products: 19/19`, `inventories: 19/19`, `deliveryPartners: 2/2`, `orders: 0/0`, `shipments: 0/0`, `users: 0/0`; `sampleIntegrityOk: true` (`liv-pure-ds-syrup`) | **Tested and passed** |

---

## 7. Confirmed Bugs Found & Fixed During This Audit
1. **Mongoose v9 `pre("save")` Hook Crash (`Shipment.js`, `Inventory.js`) — FIXED:**
   - Synchronous `pre("save", function(next) { next(); })` threw `TypeError: next is not a function` under Mongoose v9, blocking order/shipment/inventory saves. Removed `next` callback parameter; all 13 tests + load writes verified passing.
2. **Compound Sparse Index Blocking Multiple COD Orders (`Order.js`) — FIXED:**
   - `{ user: 1, idempotencyKey: 1 }, { unique: true, sparse: true }` indexed `(user, null)`, blocking a user from placing >1 order without `idempotencyKey`. Replaced with `partialFilterExpression: { idempotencyKey: { $type: "string" } }` (and same for `razorpayOrderId`) and synced live indexes cleanly.
3. **Concurrent Repeated Cancellation Double Stock Restoration (`adminService.js`) — FIXED:**
   - `updateOrderStatus` non-atomic read-then-save restored stock multiple times on concurrent cancel requests (`2 → 5`). Replaced with atomic `Order.findOneAndUpdate({ _id, orderStatus: { $in: allowedNonCancelledFrom } }, ..., { returnDocument: "before" })` and verified stock restores strictly once (`2 → 3`).
4. **In-Memory `SORT` on Filtered Bestseller Queries (`Product.js`) — FIXED:**
   - Appended `createdAt: -1` to `{ isActive: 1, categorySlug: 1, isBestseller: -1, createdAt: -1 }` and confirmed `IXSCAN` with zero `SORT` stage via `.explain("executionStats")`.

---

## 8. Remaining Operational Risks & Untested Scenarios
1. **Webhook Before `/verify` Drop-off (Low/Medium Risk):** If a user pays via UPI and terminates the browser before `/api/orders/razorpay/verify` executes, no `Order` row exists yet when `payment.captured` arrives. Fix later by persisting a `PENDING_PAYMENT` order or `CheckoutIntent` during `/razorpay/create`.
2. **Hostinger Region vs Atlas Region Latency:** Remote cross-region Atlas latency adds ~100–300 ms per DB roundtrip; co-locate Hostinger server & Atlas cluster (`ap-south-1`), and paginate `GET /api/orders/my` (`15/page` instead of `50/request`, which was `62 KB/req` in load tests).
3. **Not Tested:** Live production Razorpay checkout UI end-to-end (blocked by absence of live/sandbox Razorpay keys in `.env`), sustained multi-hour soak testing for gradual heap drift, and `M10+` Atlas automated Point-in-Time Recovery (tested script-based JSON backup/restore instead).
4. **Verified Suite Status After Final Code Edits:** `npm test` passed **`13 / 13`** tests (`336.46 ms`) and `DEFAULT_DB_INDEXES_SYNCED` completed cleanly.
