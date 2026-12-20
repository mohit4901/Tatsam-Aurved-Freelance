const MAX_SAMPLES = 200;

const metrics = {
  startedAt: Date.now(),
  totalRequests: 0,
  totalErrors: 0,
  samples: [],
};

export function requestTiming(req, res, next) {
  const t0 = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - t0) / 1e6;
    metrics.totalRequests += 1;
    if (res.statusCode >= 500) metrics.totalErrors += 1;
    metrics.samples.push(durationMs);
    if (metrics.samples.length > MAX_SAMPLES) {
      metrics.samples.shift();
    }
  });

  // Set header right before headers flush
  const origWriteHead = res.writeHead;
  res.writeHead = function writeHeadWithTiming(...args) {
    const durationMs = Number(process.hrtime.bigint() - t0) / 1e6;
    if (!res.headersSent) {
      res.setHeader("X-Response-Time", `${durationMs.toFixed(2)}ms`);
    }
    return origWriteHead.apply(this, args);
  };

  next();
}

export function getDiagnosticsSnapshot() {
  const sorted = [...metrics.samples].sort((a, b) => a - b);
  const count = sorted.length;
  const avgMs = count ? sorted.reduce((a, b) => a + b, 0) / count : 0;
  const p95Ms = count ? sorted[Math.min(count - 1, Math.floor(count * 0.95))] : 0;
  const mem = process.memoryUsage();

  return {
    uptimeSec: Math.round((Date.now() - metrics.startedAt) / 1000),
    totalRequests: metrics.totalRequests,
    totalErrors: metrics.totalErrors,
    avgResponseMs: Number(avgMs.toFixed(2)),
    p95ResponseMs: Number(p95Ms.toFixed(2)),
    memoryMB: {
      rss: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsed: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
    },
  };
}
