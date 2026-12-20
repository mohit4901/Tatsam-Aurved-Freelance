import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB, disconnectDB } from "../config/db.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Inventory from "../models/Inventory.js";
import Order from "../models/Order.js";
import Shipment from "../models/Shipment.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runBackup() {
  const connected = await connectDB();
  if (!connected) {
    console.error("[Backup] Cannot export MongoDB Atlas snapshot without MONGODB_URI.");
    process.exit(1);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.resolve(__dirname, `../backups/atlas-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });

  const collections = [
    ["categories", () => Category.find().lean()],
    ["products", () => Product.find().lean()],
    ["inventories", () => Inventory.find().lean()],
    ["deliveryPartners", () => DeliveryPartner.find().lean()],
    ["orders", () => Order.find().select("-razorpaySignature").lean()],
    ["shipments", () => Shipment.find().lean()],
    ["users", () => User.find().select("-passwordHash").lean()],
  ];

  const summary = { createdAt: new Date().toISOString(), counts: {} };
  for (const [name, loader] of collections) {
    const docs = await loader();
    summary.counts[name] = docs.length;
    fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(docs, null, 2));
  }
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(summary, null, 2));

  console.log(`[Backup] Atlas snapshot saved to ${outDir}`);
  console.log("[Backup] Counts:", summary.counts);
  await disconnectDB();
  if (mongoose.connection.readyState !== 0) process.exit(0);
}

runBackup().catch((err) => {
  console.error("[Backup] Failed:", err.message);
  process.exit(1);
});
