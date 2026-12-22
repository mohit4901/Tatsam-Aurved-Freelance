# Google Search Console, GA4 & Google Merchant Center Setup Guide

This guide lists the exact owner actions required to verify ownership, enable search & shopping telemetry, and submit feeds for **`https://tatsamaurveda.com`**.

> **Honest Status Note:** Ownership verification, DNS TXT record changes, and Google account linking require access to your Google account and DNS registrar (GoDaddy / Cloudflare / Hostinger). None of these external verifications have been pre-verified by code.

---

## 1. Domain & Canonical URL Setup

1. Ensure DNS points `tatsamaurveda.com` (and `www.tatsamaurveda.com`) to your active hosting target (`HTTPS` enabled).
2. In your Node.js server `.env`, configure:
   ```env
   PUBLIC_SITE_URL=https://tatsamaurveda.com
   ```
   and in `client` Vercel / Vite build environment:
   ```env
   VITE_PUBLIC_SITE_URL=https://tatsamaurveda.com
   ```
3. All requests on `www.tatsamaurveda.com` or plain `http://` automatically issue HTTP `301` redirects to `https://tatsamaurveda.com/...`.

---

## 2. Google Search Console Domain Verification

1. Go to [Google Search Console](https://search.google.com/search-console/).
2. Choose **Domain** property type and enter `tatsamaurveda.com`.
3. Copy the DNS **TXT record** provided by Google (`google-site-verification=...`).
4. Add the TXT record inside your domain DNS zone (Cloudflare / Hostinger / GoDaddy) and click **Verify**.
5. Once verified, open **Sitemaps** in the left sidebar and submit:
   ```text
   https://tatsamaurveda.com/sitemap.xml
   ```
6. Use **URL Inspection** on:
   - `https://tatsamaurveda.com/`
   - `https://tatsamaurveda.com/categories/combos`
   - `https://tatsamaurveda.com/products/liv-pure-ds-syrup`
   to confirm Googlebot renders the injected metadata, canonical link, JSON-LD schema, and page copy cleanly.
7. Monitor **Core Web Vitals** (LCP <= 2.5s, INP < 200ms, CLS <= 0.1 at p75) and **Indexing -> Pages** reports weekly once traffic accrues.

---

## 3. Google Analytics 4 (GA4) Activation

1. Create a Web Data Stream for `https://tatsamaurveda.com` in [Google Analytics](https://analytics.google.com/).
2. Copy your Measurement ID (`G-XXXXXXXXXX`).
3. Add it to your Client Vite build environment variables:
   ```env
   VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```
4. No code edits required—`client/src/utils/analytics.js` automatically initializes `gtag.js` and emits `page_view`, `view_item`, `view_item_list`, `add_to_cart`, `begin_checkout`, and `purchase` events once `VITE_GA_MEASUREMENT_ID` is set.

---

## 4. Google Merchant Center & Free Product Listings

1. Open [Google Merchant Center](https://merchants.google.com/) and register **Tatsam Ayurved** (`https://tatsamaurveda.com`).
2. Verify & claim your website URL (automatically passes after DNS Search Console verification).
3. Complete your Business Information (Panipat, Haryana address, GSTIN `06ABAFT4879K1ZN`, customer support phone/email, and Shipping & Return policies matching `business.config.json`).
4. Under **Products -> Feeds -> Add product source -> Add products from a file**, enter the live feed URL:
   ```text
   https://tatsamaurveda.com/feeds/google-merchant-center.xml
   ```
5. Enable **Daily Scheduled Fetch** (midnight IST) and activate **Free Product Listings** in India.
6. *Checklist Notes:* Keep all product `salePrice`, stock status (`in_stock` / `out_of_stock`), and shipping rates updated via the Admin Panel so feed & storefront prices stay 100% synchronized.
