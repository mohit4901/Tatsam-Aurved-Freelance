# MongoDB Atlas Independent Backup Guide

> **Critical Reminder:** Hostinger's website/cPanel backup only backs up files hosted on Hostinger (`client/dist/`, `server/` source). Because Tatsam Ayurved stores products, inventory, orders, shipments, and customer accounts externally in **MongoDB Atlas**, Hostinger backups do **NOT** back up your database.

---

## 1. Enable Automated Backups on MongoDB Atlas
- **M10+ / Dedicated Tiers:** Enable **Cloud Backups** in MongoDB Atlas with automated daily snapshots and Point-in-Time Restore (PITR).
- **M0 Free / Flex Tiers:** Automated continuous cloud snapshots are limited or unavailable on M0 Free; use an independent off-host `mongodump` schedule or our built-in snapshot exporter (`npm run backup`) stored off-server (e.g., encrypted S3/Google Drive/local vault).

## 2. Independent CLI Snapshot (`npm run backup`)
1. Ensure `MONGODB_URI` is present in `server/.env` (or project root `.env`).
2. Run:
   ```bash
   npm run backup
   ```
3. Snapshots are exported into `server/backups/atlas-<timestamp>/` (gitignored, containing `categories.json`, `products.json`, `inventories.json`, `deliveryPartners.json`, `orders.json`, `shipments.json`, `users.json` with `passwordHash` and `razorpaySignature` omitted for safety, plus `manifest.json`).
4. Move completed backups off Hostinger (local encrypted storage or cloud bucket) and never commit `server/backups/` to GitHub.

## 3. Native Binary `mongodump` Backup (Recommended for Production)
```bash
mongodump --uri="$MONGODB_URI" --gzip --archive="tatsam-atlas-$(date +%F).gz"
```
To verify integrity periodically, test restoring into a separate staging database via `mongorestore --gzip --archive=... --nsFrom="tatsam.*" --nsTo="tatsam_staging.*"`.
