const MAX_BUCKETS = 10_000;

/**
 * Lightweight fixed-window rate limiter with bounded bucket map (zero external deps).
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 100, keyPrefix = "api" } = {}) {
  const buckets = new Map();

  const sweepTimer = setInterval(() => {
    const now = Date.now();
    for (const [k, entry] of buckets.entries()) {
      if (entry.resetAt <= now) buckets.delete(k);
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  if (typeof sweepTimer.unref === "function") sweepTimer.unref();

  return function rateLimitMiddleware(req, res, next) {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    let entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      if (!entry && buckets.size >= MAX_BUCKETS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) buckets.delete(oldestKey);
      }
      entry = { count: 1, resetAt: now + windowMs };
      buckets.set(key, entry);
    } else {
      entry.count += 1;
    }

    const remaining = Math.max(0, max - entry.count);
    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (entry.count > max) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }
    return next();
  };
}
