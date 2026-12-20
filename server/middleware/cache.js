let catalogEpoch = 1;

export function getCatalogEpoch() {
  return catalogEpoch;
}

export function bumpCatalogEpoch() {
  catalogEpoch += 1;
  return catalogEpoch;
}

export function publicCatalogCache(maxAgeSec = 60, swrSec = 300) {
  return (_req, res, next) => {
    const origWriteHead = res.writeHead;
    res.writeHead = function cacheAwareWriteHead(statusCode, ...rest) {
      if (!res.headersSent) {
        if (statusCode >= 200 && statusCode < 300) {
          res.setHeader(
            "Cache-Control",
            `public, max-age=${maxAgeSec}, stale-while-revalidate=${swrSec}`
          );
          res.setHeader("X-Catalog-Version", String(catalogEpoch));
        } else {
          res.setHeader("Cache-Control", "no-store");
        }
      }
      return origWriteHead.apply(this, [statusCode, ...rest]);
    };
    next();
  };
}

export function noStoreCache(_req, res, next) {
  res.setHeader("Cache-Control", "private, no-store, no-cache, must-revalidate");
  next();
}
