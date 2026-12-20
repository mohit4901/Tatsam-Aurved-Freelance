import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";
import Admin from "../models/Admin.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import { CATEGORIES_SEED, PRODUCTS_CATALOG } from "../data/productsCatalog.js";

const SAMPLE_DELIVERY_PARTNERS = [
  {
    name: "Tatsam Express North",
    code: "TAT-DEL-01",
    phone: "+91 98000 11001",
    email: "north-dispatch@tatsamayurved.local",
    vehicleType: "Delivery Van",
    servicePincodes: ["110001", "122001", "127306", "131001", "302001"],
    isActive: true,
  },
  {
    name: "Tatsam Express West",
    code: "TAT-DEL-02",
    phone: "+91 98000 11002",
    email: "west-dispatch@tatsamayurved.local",
    vehicleType: "Courier Partner",
    servicePincodes: ["400001", "411001", "380001", "395001"],
    isActive: true,
  },
];

async function seed() {
  const connected = await connectDB();
  if (!connected) {
    console.error("Cannot run seedProducts.js without MONGODB_URI in environment.");
    process.exit(1);
  }

  console.log("Seeding categories (idempotent upsert)...");
  const categoryMap = new Map();
  for (const cat of CATEGORIES_SEED) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, doc._id);
  }

  console.log("Seeding 19 Tatsam Ayurved products (idempotent upsert)...");
  for (const prod of PRODUCTS_CATALOG) {
    const categoryId = categoryMap.get(prod.categorySlug);
    const saved = await Product.findOneAndUpdate(
      { slug: prod.slug },
      {
        $setOnInsert: {
          ...prod,
          category: categoryId,
        },
      },
      { upsert: true, new: true }
    );

    await Inventory.findOneAndUpdate(
      { product: saved._id },
      {
        $setOnInsert: {
          product: saved._id,
          sku: saved.sku,
          stockQuantity: saved.stockQuantity,
          lowStockThreshold: 15,
          history: [
            {
              delta: saved.stockQuantity,
              reason: "SEED_INITIAL",
              note: "Initial catalog seed",
            },
          ],
        },
      },
      { upsert: true, new: true }
    );
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@tatsamayurved.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeStrong123!";
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await Admin.create({
      name: process.env.ADMIN_NAME || "Tatsam Admin",
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  for (const partner of SAMPLE_DELIVERY_PARTNERS) {
    await DeliveryPartner.findOneAndUpdate(
      { code: partner.code },
      { $setOnInsert: partner },
      { upsert: true }
    );
  }

  console.log("Seed completed cleanly with zero duplicates.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
