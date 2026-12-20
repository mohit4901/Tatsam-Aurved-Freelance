import { ENV } from "../config/env.js";

/**
 * Recursively strips MongoDB operator keys ($..., keys with dots) from request objects
 * to block NoSQL operator injection (e.g., {"email": {"$ne": null}}).
 */
export function sanitizeValue(val, depth = 0) {
  if (depth > 8 || val === null || val === undefined) return val;
  if (typeof val === "string") {
    return val.replace(/\u0000/g, "").trim();
  }
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof val === "object") {
    const clean = {};
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      clean[k] = sanitizeValue(v, depth + 1);
    }
    return clean;
  }
  return val;
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === "object") {
    for (const [k, v] of Object.entries(req.params)) {
      if (typeof v === "string") req.params[k] = v.replace(/\u0000/g, "");
    }
  }
  if (req.query && typeof req.query === "object") {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith("$") || key.includes(".")) {
        delete req.query[key];
      } else {
        const cleaned = sanitizeValue(req.query[key]);
        if (typeof cleaned === "object" && !Array.isArray(cleaned)) {
          // Reject nested query operator objects passed in URL params
          req.query[key] = "";
        } else {
          req.query[key] = cleaned;
        }
      }
    }
  }
  next();
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  if (ENV.IS_PROD) {
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  next();
}
