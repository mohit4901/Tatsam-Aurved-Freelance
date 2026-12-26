import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: process.env.NODE_ENV === "production",
  PORT: Number(process.env.PORT) || 5000,
  PUBLIC_SITE_URL: (process.env.PUBLIC_SITE_URL || "https://tatsumayurveda.com")
    .trim()
    .replace(/\/+$/, ""),
  MONGODB_URI: process.env.MONGODB_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "",
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || "",
};

export function getJwtSecret() {
  if (ENV.JWT_SECRET && ENV.JWT_SECRET.length >= 16) {
    return ENV.JWT_SECRET;
  }
  if (ENV.IS_PROD) {
    throw new Error("JWT_SECRET (>= 16 chars) must be set in production");
  }
  return "tatsam_dev_secret_change_in_production";
}
