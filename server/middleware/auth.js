import jwt from "jsonwebtoken";
import { connectDB, isDBReady } from "../config/db.js";
import { ENV, getJwtSecret } from "../config/env.js";
import Admin from "../models/Admin.js";

const adminActiveCache = new Map();
const ADMIN_CACHE_TTL_MS = 15_000;

export function clearAdminStatusCache(adminId) {
  if (adminId) adminActiveCache.delete(String(adminId));
  else adminActiveCache.clear();
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
}

export async function requireDB(req, res, next) {
  if (!isDBReady() && ENV.MONGODB_URI) {
    await connectDB();
  }
  if (!isDBReady()) {
    return res.status(503).json({
      error: "Database unavailable. Please configure MONGODB_URI in environment variables.",
    });
  }
  return next();
}

export function requireCustomer(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Authentication required" });
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== "CUSTOMER") {
      return res.status(403).json({ error: "Customer access required" });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session" });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Admin authentication required" });
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== "ADMIN" && decoded.role !== "SUPER_ADMIN") {
      return res.status(403).json({ error: "Admin access required" });
    }

    // Verify live admin active status & role against DB when connected
    if (isDBReady() && decoded.id) {
      const cacheKey = String(decoded.id);
      const cached = adminActiveCache.get(cacheKey);
      let record = cached && cached.expiresAt > Date.now() ? cached.data : null;
      if (!record) {
        record = await Admin.findById(decoded.id).select("isActive role").lean();
        adminActiveCache.set(cacheKey, {
          data: record,
          expiresAt: Date.now() + ADMIN_CACHE_TTL_MS,
        });
      }
      if (!record || !record.isActive) {
        return res.status(403).json({ error: "Admin account is inactive or revoked" });
      }
      decoded.role = record.role;
    }

    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired admin session" });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const role = req.admin?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({ error: "Insufficient permissions for this action" });
    }
    return next();
  };
}
