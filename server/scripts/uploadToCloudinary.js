import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");
const IMAGES_DIR = path.join(ROOT_DIR, "client/public/images");

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET in .env");
  process.exit(1);
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (/\.(webp|jpg|jpeg|png|avif)$/i.test(entry.name)) out.push(full);
  }
  return out.sort();
}

function signParams(params) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(sorted + apiSecret).digest("hex");
}

async function uploadFile(absPath) {
  const relFromPublic = path.relative(path.join(ROOT_DIR, "client/public"), absPath).replace(/\\/g, "/");
  const localWebPath = `/${relFromPublic}`;
  const publicId = `tatsam-ayurved/${relFromPublic.replace(/\.[^.]+$/, "")}`;
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign = {
    invalidate: "true",
    overwrite: "true",
    public_id: publicId,
    timestamp,
  };
  const signature = signParams(paramsToSign);

  const fileBuf = fs.readFileSync(absPath);
  const form = new FormData();
  form.append("file", new Blob([fileBuf]), path.basename(absPath));
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("public_id", publicId);
  form.append("overwrite", "true");
  form.append("invalidate", "true");
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Cloudinary upload failed for ${localWebPath}: ${data?.error?.message || res.status}`);
  }

  // Canonical auto-optimized CDN URL (serves AVIF/WebP + quality auto)
  const optimizedUrl = `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto/v${data.version}/${data.public_id}.${data.format}`;
  return { localWebPath, optimizedUrl, bytes: data.bytes };
}

async function main() {
  const files = walkFiles(IMAGES_DIR);
  console.log(`Found ${files.length} optimized local images to upload to Cloudinary (${cloudName})...`);

  const urlMap = {};
  let totalUploadedBytes = 0;
  const CONCURRENCY = 6;
  let cursor = 0;

  async function worker() {
    while (cursor < files.length) {
      const idx = cursor++;
      const file = files[idx];
      const { localWebPath, optimizedUrl, bytes } = await uploadFile(file);
      urlMap[localWebPath] = optimizedUrl;
      totalUploadedBytes += bytes;
      if ((idx + 1) % 15 === 0 || idx + 1 === files.length) {
        console.log(`Uploaded ${idx + 1}/${files.length}: ${localWebPath}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`All ${files.length} images uploaded (${(totalUploadedBytes / 1024 / 1024).toFixed(2)} MB on Cloudinary).`);

  // Replace local /images/... strings in code catalogs & homepage data
  const targetFiles = [
    path.join(ROOT_DIR, "client/src/data/productsCatalog.js"),
    path.join(ROOT_DIR, "server/data/productsCatalog.js"),
    path.join(ROOT_DIR, "client/src/data/homepageData.js"),
  ];

  for (const tf of targetFiles) {
    let text = fs.readFileSync(tf, "utf8");
    let count = 0;
    for (const [localPath, cdnUrl] of Object.entries(urlMap)) {
      if (text.includes(localPath)) {
        text = text.split(localPath).join(cdnUrl);
        count += 1;
      }
    }
    fs.writeFileSync(tf, text);
    console.log(`Updated ${count} unique image paths in ${path.relative(ROOT_DIR, tf)}`);
  }

  // Update live MongoDB Atlas Product, Category, and Order documents
  const dbOk = await connectDB();
  if (dbOk) {
    for (const cat of await Category.find().lean()) {
      if (cat.image && urlMap[cat.image]) {
        await Category.updateOne({ _id: cat._id }, { $set: { image: urlMap[cat.image] } });
      }
    }
    for (const prod of await Product.find().lean()) {
      const nextPrimary = urlMap[prod.primaryImage] || prod.primaryImage;
      const nextGallery = (prod.galleryImages || []).map((g) => urlMap[g] || g);
      await Product.updateOne(
        { _id: prod._id },
        { $set: { primaryImage: nextPrimary, galleryImages: nextGallery } }
      );
    }
    for (const ord of await Order.find().lean()) {
      let changed = false;
      const nextItems = (ord.items || []).map((it) => {
        if (it.image && urlMap[it.image]) {
          changed = true;
          return { ...it, image: urlMap[it.image] };
        }
        return it;
      });
      if (changed) {
        await Order.updateOne({ _id: ord._id }, { $set: { items: nextItems } });
      }
    }
    console.log("Synced Cloudinary URLs into MongoDB Atlas (categories, products, orders).");
    await disconnectDB();
  }

  console.log("DONE_CLOUDINARY_SYNC");
}

main().catch((err) => {
  console.error("Cloudinary upload script failed:", err);
  process.exit(1);
});
