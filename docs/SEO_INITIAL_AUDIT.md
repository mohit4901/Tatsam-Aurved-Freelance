# Tatsam Ayurved — Initial SEO & Codebase Audit (Phase 0)

**Target Canonical Origin:** `https://tatsamaurveda.com`  
**Audit Date:** 2026-12-22  
**Stack Audited:** React 19 + Vite 6 (`client/`), Node.js + Express (`server/`), MongoDB Atlas (`server/models/`), Vercel (`client/vercel.json`, `admin/vercel.json`).

---

## 1. Current Routing & Rendering Architecture

- **Frontend Routing (`client/src/App.jsx`, `client/src/context/StoreContext.jsx`):** Uses custom `window.history.pushState` state-driven routing via `StoreContext`.
- **Current Public & Utility Routes Audited:**
  - `/` (Homepage)
  - `/shop` (All products / filterable via `?category=`, `?search=`, `?bestseller=true`)
  - `/products/:slug` (25 active catalog SKUs: 19 single formulations + 6 combo packs)
  - `/privacy-policy`, `/refund-policy`, `/shipping-policy`, `/terms-of-service`, `/contact`
  - `/checkout`, `/account`, `/orders`, `/wishlist` (private transactional/user flows)
  - **Missing Public Content Routes Identified:** Clean crawlable `/categories/:slug` landing pages, `/about` (brand story & regulatory identity), `/journal` + `/journal/:slug` (educational guides), `/sitemap.xml`, `/robots.txt`, `/feeds/google-merchant-center.xml`.
- **Server Serving Model (`server/app.js` lines 90–96):**
  - Previously used a static catch-all `app.get(/^(?!\/api).*/, ...)` serving `client/dist/index.html` identically for **every route**, including unknown product URLs (`/products/non-existent-slug`) -> causing **Soft 404s** and **CSR-only metadata**.

---

## 2. Active Catalog Inventory Verified (MongoDB + Static Fallback)

- **7 Active Categories:** `liver-care`, `gut-and-digestion`, `skin-and-allergy-care`, `heart-and-cardiovascular`, `immunity-and-vitality`, `womens-health`, `combos`.
- **25 Active Products:**
  - 19 proprietary remedies (`liv-pure-ds-syrup`, `gastro-syrup`, `allerzen-syrup`, `allerzen-capsule`, `allerzen-cream`, `immuno-plus-syrup`, `relex-forte-syrup`, `cardex-forte-syrup`, `cardex-forte-tea`, `swarn-shakti-bhasam`, `luco-21-syrup`, `luco-21-powder`, `luco-21-tablet`, `purushottam-pak`, `purush-ratna-avleh`, `purush-ratna-capsule`, `purush-ratna-tablet`, `purush-ratna-oil`, `shudh-shilajit-gold`).
  - 6 combo packs (`luco-21-womens-wellness-combo`, `healthy-heart-cardex-combo`, `purush-ratna-vitality-combo`, `allerzen-complete-skin-combo`, `allerzen-capsule-cream-duo`, `liver-digestive-combo`).
- **Scope Clarification:** The brand's genuine product catalog focuses on proprietary internal & topical wellness formulations (liver, gut, skin allergy, cardiovascular, vitality, women's care), **not** hair oils or scalp serums. All SEO titles, descriptions, keywords, schema, and educational guides must strictly reflect this authentic catalog without fabricating products or medical claims.

---

## 3. Specific Gaps Found in Audit

| Category | Finding | Risk / Impact | Fix Planned |
| --- | --- | --- | --- |
| **Rendering & Meta** | Static `client/index.html` emitted identical `<title>`, `<meta name="description">`, OG tags, and no `<link rel="canonical">` for all routes | Search crawlers without JS execution saw identical home metadata across all 25 PDPs and policies | Implement server-side dynamic HTML meta, canonical URL, JSON-LD, and pre-render semantic content injection in `server/app.js` + `SeoManager.jsx` |
| **HTTP Status Codes** | Unknown `/products/:slug` or garbage routes returned `200 OK` | Soft 404 indexing bloat & crawl waste | Validate product/category/article slugs on Express server and return true HTTP `404` when absent |
| **Canonical & www Redirect** | No `PUBLIC_SITE_URL` enforcement or `www` -> apex `301` redirect; relative `/og-banner.jpg` in `index.html` | Split canonical signals (`www` vs non-`www`, preview domains vs live domain) | Add `PUBLIC_SITE_URL=https://tatsamaurveda.com`, `301` redirect middleware on `www.`, absolute canonical/OG URLs |
| **Indexing Controls** | Private routes (`/checkout`, `/account`, `/orders`, `/wishlist`, `/shop?search=...`) lacked `noindex, nofollow`; missing `/robots.txt` and `/sitemap.xml` | Private / filtered utility URLs could be indexed; slow discovery of PDPs | Serve dynamic `/sitemap.xml` and `/robots.txt` + `X-Robots-Tag` & `<meta name="robots">` |
| **Structured Data** | Zero JSON-LD (`OnlineStore`, `WebSite`, `Product`, `Offer`, `BreadcrumbList`, `CollectionPage`, `Article`) | No rich product snippets or Merchant Center parity | Generate validated schema strictly from live MongoDB catalog fields without fake reviews/GTINs |
| **Merchant Feed** | No `/feeds/google-merchant-center.xml` endpoint | Cannot sync catalog for Google Shopping / Free Listings | Build dynamic RSS/Atom XML Google Merchant feed from active SKUs |
| **Internal Linking** | Product cards, header/footer menus relied mostly on `<button onClick>` | Crawlers follow `<a href>` much more reliably than JS click handlers | Convert core category, product, and navigation links to semantic `<a href>` with SPA click interception |
| **Homepage H1** | Homepage lacked an explicit `<h1>` tag (`heroBanner1` was an image) | Weak semantic document outline on `/` | Add clean visible `<h1>` in primary homepage intro while keeping visual design intact |
| **Pending Identity Fields** | `business.config.json` still has `entityType: null`, `cin: null`, `courierPartners: null`, no social handles listed | Organization `sameAs` & statutory registration fields remain partial | Document remaining owner confirmations clearly without inventing fake values |
