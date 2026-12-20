# Tatsam Ayurved

> *Rooted in Nature • Backed by Ayurveda*

Full-stack e-commerce platform for **Tatsam Ayurved**, architected with a decoupled storefront (`client/`), standalone Admin Console (`admin/`), and modular Node.js + Express backend (`server/`) backed by MongoDB Atlas, Razorpay prepaid payments, and Cloudinary image delivery.

---

## Architecture

```
├── client/     # Customer Storefront (React 19, Vite, Tailwind CSS v4) -> Hostinger Node.js static build
├── admin/      # Standalone Admin Console (React 19, Vite, Tailwind CSS v4) -> Vercel Hobby deployment
├── server/     # Modular Monolith API & SSR static server (Express 5, Mongoose 9, JWT, RBAC)
└── docs/       # Architecture audit, DB schema, product mapping, backup & performance reports
```

- **Storefront + API (`client/` + `server/`):** Single Node.js deployment serving `client/dist/` alongside `/api/*` endpoints.
- **Admin Console (`admin/`):** Deployed independently as a static SPA on Vercel (`admin/vercel.json`) connecting to the backend API via `VITE_API_BASE_URL`.
- **Media Delivery:** Product & brand assets served from Cloudinary CDN (`f_auto,q_auto` WebP/AVIF with responsive sizing).

---

## Key Features

- **Curated Ayurvedic Catalog:** 19 proprietary formulations across Liver Care, Gut & Digestion, Skin & Allergy Care, Heart & Cardiovascular, Immunity & Vitality, and Women's Health—each with pack variants, ingredients, dosage, FAQs, and interactive root-cause explorer.
- **Prepaid Online Checkout (Razorpay):** Verified Razorpay checkout with HMAC-SHA256 signature validation, server-side amount/currency verification, payment-status capture checks, and idempotent webhook processing.
- **Atomic Inventory & Order Safety:** Conditional MongoDB stock decrements (`stockQuantity >= quantity`) with automatic multi-item rollback, composite user-scoped idempotency keys, and single-restoration cancellation locks.
- **Admin Operations & Alerts:** Dashboard KPIs, Product/Category/Inventory management, Order status sync with Shipments & Delivery Partners, and bold unpaid/failed-payment dispatch blocks enforced on the backend.
- **Security & Performance:** Bcrypt password hashing, customer/admin RBAC isolation, sliding-window rate limiting, NoSQL `$`/`.` key sanitization, HTTP `Cache-Control`, and epoch-invalidated in-memory catalog caching.

---

## Quick Start

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment
Create `.env` (or `server/.env`) with:

| Variable | Description |
|----------|-------------|
| `PORT` | Backend HTTP port (e.g. `5055` locally; `process.env.PORT` in production) |
| `NODE_ENV` | `development` or `production` |
| `CORS_ORIGINS` | Comma-separated allowed origins (e.g. `https://your-admin.vercel.app`) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Signing secret (`>= 16` chars required in production) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay checkout verification keys |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook HMAC verification secret |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | Cloudinary media upload credentials |

For `admin/` on Vercel, set `VITE_API_BASE_URL` (see `admin/.env.example`).

### 3. Seed Database & Run Locally
```bash
# Seed categories, 19 products, inventory, delivery partners & admin account
npm run seed

# Start services in separate terminals
npm run dev:server   # API Server
npm run dev:client   # Customer Storefront
npm run dev:admin    # Admin Console
```

---

## Available Scripts

| Command | Action |
|---------|--------|
| `npm run install:all` | Install dependencies for `server`, `client`, and `admin` |
| `npm run build` | Build customer storefront (`client/dist`) |
| `npm run build:admin` | Build standalone admin SPA (`admin/dist`) |
| `npm run build:all` | Build both `client` and `admin` production bundles |
| `npm start` | Start production Express server (`server/index.js`) |
| `npm run seed` | Idempotently seed MongoDB Atlas catalog & admin user |
| `npm run backup` | Export timestamped JSON snapshot from MongoDB Atlas (`server/backups/`) |
| `npm test` | Run backend unit, integration & security test suite (`node --test`) |

---

## Documentation

- [Architecture Audit](docs/ARCHITECTURE_AUDIT.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Performance & Reliability Report](docs/PERFORMANCE_AND_RELIABILITY_REPORT.md)
- [Asset-to-Product Mapping](docs/ASSET_PRODUCT_MAPPING.md)
- [MongoDB Atlas Backup Guide](docs/ATLAS_BACKUP_GUIDE.md)
