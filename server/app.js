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
import {
  generateMerchantFeedXml,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
  resolvePageSeo,
} from "./services/seoService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDistDir = path.resolve(__dirname, "../client/dist");

export function createApp({ distDir = defaultDistDir } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.set("etag", "weak");

  app.use(securityHeaders);
  app.use(compression({ threshold: 1024 }));

  // Enforce canonical HTTPS & non-www 301 redirect in production / canonical host matching
  app.use((req, res, next) => {
    const rawHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
    const cleanHost = rawHost.split(",")[0].split(":")[0].trim();
    const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
    if (ENV.IS_PROD && proto === "http" && cleanHost && !cleanHost.includes("localhost")) {
      return res.redirect(301, `${ENV.PUBLIC_SITE_URL}${req.originalUrl}`);
    }
    if (cleanHost.startsWith("www.") && !cleanHost.includes("localhost")) {
      const targetOrigin = ENV.PUBLIC_SITE_URL || `https://${cleanHost.replace(/^www\./, "")}`;
      return res.redirect(301, `${targetOrigin}${req.originalUrl}`);
    }
    return next();
  });

  app.use((req, res, next) => {
    const reqHost = String(req.headers["x-forwarded-host"] || req.headers.host || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    const isStaticAsset = /^\/(assets|images|favicon\.png|og-banner\.jpg|robots\.txt|sitemap\.xml|feeds\/)/.test(
      req.path || ""
    );

    const allowedOrigins = new Set([
      "https://tatsumayurveda.com",
      "https://www.tatsumayurveda.com",
      "https://tatsamaurveda.vercel.app",
      ...ENV.CORS_ORIGINS.map((o) => o.toLowerCase()),
    ]);

    return cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (isStaticAsset) return callback(null, true);
        const normOrigin = origin.trim().toLowerCase().replace(/\/+$/, "");
        const isSameOrigin =
          Boolean(reqHost) &&
          (normOrigin === `http://${reqHost}` ||
            normOrigin === `https://${reqHost}` ||
            (ENV.PUBLIC_SITE_URL && normOrigin === ENV.PUBLIC_SITE_URL.toLowerCase()));
        if (isSameOrigin) return callback(null, true);
        if (allowedOrigins.has(normOrigin)) {
          return callback(null, true);
        }
        if (!ENV.IS_PROD && ENV.CORS_ORIGINS.length === 0) return callback(null, true);
        return callback(new AppError("Origin not allowed by CORS", 403, "CORS_FORBIDDEN"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Idempotency-Key"],
    })(req, res, next);
  });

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

  // Crawlability, dynamic XML sitemap & Google Merchant Center product feed
  app.get("/robots.txt", (req, res) => {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(generateRobotsTxt(req));
  });

  app.get("/sitemap.xml", async (req, res, next) => {
    try {
      const xml = await generateSitemapXml(req);
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
      return res.send(xml);
    } catch (err) {
      return next(err);
    }
  });

  app.get("/feeds/google-merchant-center.xml", async (req, res, next) => {
    try {
      const xml = await generateMerchantFeedXml(req);
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
      return res.send(xml);
    } catch (err) {
      return next(err);
    }
  });

  if (fs.existsSync(distDir)) {
    const indexPath = path.join(distDir, "index.html");
    const templateHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, "utf8") : "";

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
    app.use(express.static(distDir, { maxAge: "1d", index: false }));

    app.get(/^(?!\/api).*/, async (req, res, next) => {
      try {
        if (!templateHtml) {
          return res.status(404).send("Storefront build not found");
        }
        const seo = await resolvePageSeo({
          pathname: req.path,
          query: req.query,
          req,
        });
        if (seo.robots && seo.robots.includes("noindex")) {
          res.setHeader("X-Robots-Tag", seo.robots);
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        const rendered = injectSeoIntoHtml(templateHtml, seo);
        return res.status(seo.status || 200).send(rendered);
      } catch (err) {
        return next(err);
      }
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
