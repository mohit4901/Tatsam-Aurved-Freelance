import mongoose from "mongoose";
import { ENV } from "./env.js";

let isConnected = false;
let listenersAttached = false;

export async function connectDB() {
  const uri = ENV.MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) {
    if (!ENV.IS_PROD) {
      console.warn("[DB] MONGODB_URI is not set. Running catalog in static fallback mode.");
    }
    return false;
  }
  if (isConnected && mongoose.connection.readyState === 1) {
    return true;
  }
  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on("disconnected", () => {
      isConnected = false;
      console.warn("[DB] MongoDB disconnected");
    });
    mongoose.connection.on("connected", () => {
      isConnected = true;
    });
    mongoose.connection.on("error", (err) => {
      isConnected = false;
      console.error("[DB] MongoDB runtime error:", err.message);
    });
  }
  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 20000,
    });
    isConnected = true;
    console.log("[DB] Connected to MongoDB Atlas");
    return true;
  } catch (err) {
    console.error("[DB] MongoDB connection error:", err.message);
    isConnected = false;
    return false;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    isConnected = false;
  }
}

export function isDBReady() {
  return mongoose.connection.readyState === 1;
}

export function getDBStateLabel() {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  return states[mongoose.connection.readyState] || "unknown";
}
