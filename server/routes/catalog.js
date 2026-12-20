import express from "express";
import { catalogController } from "../controllers/catalogController.js";
import { publicCatalogCache } from "../middleware/cache.js";

const router = express.Router();

router.get("/config/business", publicCatalogCache(300, 600), catalogController.businessConfig);
router.get("/categories", publicCatalogCache(60, 300), catalogController.categories);
router.get("/products/suggest", publicCatalogCache(30, 120), catalogController.suggest);
router.get("/products", publicCatalogCache(60, 300), catalogController.products);
router.get("/products/:slug", publicCatalogCache(60, 300), catalogController.productBySlug);

export default router;
