import express from "express";
import compression from "compression";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { ENV } from "./config/env.js";
import { getDBStateLabel, isDBReady } from "./config/db.js";
import { getCatalogEpoch } from "./middleware/cache.js";
import { AppError, errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createRateLimiter } from "./middleware/rateLimit.js";
import { sanitizeInput, securityHeaders } from "./middleware/security.js";
import { requestTiming } from "./middleware/timing.js";
import catalogRoutes from "./routes/catalog.js";
import authRoutes from "./routes/auth.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDistDir = path.resolve(__dirname, "../client/dist");

export function createApp({ distDir = defaultDistDir } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.set("etag", "weak");

  app.use(securityHeaders);
  app.use(compression({ threshold: 1024 }));

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (ENV.CORS_ORIGINS.includes(origin)) return callback(null, true);
        if (!ENV.IS_PROD && ENV.CORS_ORIGINS.length === 0) return callback(null, true);
        return callback(new AppError("Origin not allowed by CORS", 403, "CORS_FORBIDDEN"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Idempotency-Key"],
    })
  );

  app.use(
    express.json({
      limit: "2mb",
      verify: (req, _res, buf) => {
        const cleanUrl = (req.originalUrl || "").split("?")[0];
        if (cleanUrl === "/api/orders/razorpay/webhook") {
          req.rawBody = buf;
        }
      },
    })
  );
  app.use(sanitizeInput);

  const apiLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, max: 1200, keyPrefix: "global" });
  app.use("/api", requestTiming, apiLimiter);

  app.get("/api/health", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const dbReady = isDBReady();
    const strictReady = req.query.ready === "true";
    const status = strictReady && ENV.MONGODB_URI && !dbReady ? 503 : 200;
    res.status(status).json({
      ok: status === 200,
      brand: "Tatsam Ayurved",
      dbConnected: dbReady,
      dbState: getDBStateLabel(),
      catalogVersion: getCatalogEpoch(),
      razorpayConfigured: Boolean(ENV.RAZORPAY_KEY_ID && ENV.RAZORPAY_KEY_SECRET),
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api", catalogRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/admin", adminRoutes);

  if (fs.existsSync(distDir)) {
    app.use(
      "/assets",
      express.static(path.join(distDir, "assets"), {
        maxAge: "365d",
        immutable: true,
      })
    );
    app.use(
      "/images",
      express.static(path.join(distDir, "images"), {
        maxAge: "30d",
      })
    );
    app.use(express.static(distDir, { maxAge: "1d" }));

    app.get(/^(?!\/api).*/, (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    app.get("/", (_req, res) => {
      res.json({ ok: true, service: "Tatsam Ayurved API", health: "/api/health" });
    });
  }

  app.use("/api", notFoundHandler);
  app.use(errorHandler);

  return app;
}
