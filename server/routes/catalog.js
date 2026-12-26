import express from "express";
import { catalogController } from "../controllers/catalogController.js";
import { requireCustomer, requireDB } from "../middleware/auth.js";
import { noStoreCache, publicCatalogCache } from "../middleware/cache.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { reviewService } from "../services/reviewService.js";

const router = express.Router();
const reviewLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, keyPrefix: "reviews" });

router.get("/config/business", publicCatalogCache(300, 600), catalogController.businessConfig);
router.get("/categories", publicCatalogCache(60, 300), catalogController.categories);
router.get("/products/suggest", publicCatalogCache(30, 120), catalogController.suggest);
router.get("/products", publicCatalogCache(60, 300), catalogController.products);
router.get("/products/:slug/reviews", noStoreCache, async (req, res, next) => {
  try {
    const data = await reviewService.listProductReviews(req.params.slug);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});
router.post("/products/:slug/reviews", reviewLimiter, requireDB, requireCustomer, async (req, res, next) => {
  try {
    const data = await reviewService.submitReview({
      userId: req.user.id,
      slug: req.params.slug,
      body: req.body,
    });
    return res.status(201).json(data);
  } catch (err) {
    return next(err);
  }
});
router.get("/products/:slug", publicCatalogCache(60, 300), catalogController.productBySlug);

export default router;
