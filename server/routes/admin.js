import express from "express";
import { adminController } from "../controllers/adminController.js";
import { reviewService } from "../services/reviewService.js";
import { backupService } from "../services/backupService.js";
import { requireAdmin, requireDB, requireRole } from "../middleware/auth.js";
import { noStoreCache } from "../middleware/cache.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();
const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: "admin_login",
});

router.use(noStoreCache);
router.post("/login", adminLoginLimiter, requireDB, adminController.login);

router.use(requireDB, requireAdmin);

router.get("/diagnostics", adminController.diagnostics);
router.get("/dashboard", adminController.dashboard);

router.get("/products", adminController.listProducts);
router.post("/products", adminController.createProduct);
router.put("/products/:id", adminController.updateProduct);
router.delete(
  "/products/:id",
  (req, res, next) =>
    req.query.hard === "true" ? requireRole("SUPER_ADMIN")(req, res, next) : next(),
  adminController.deleteProduct
);

router.get("/categories", adminController.listCategories);
router.post("/categories", adminController.createCategory);
router.put("/categories/:id", adminController.updateCategory);
router.delete("/categories/:id", requireRole("SUPER_ADMIN"), adminController.deleteCategory);

router.get("/inventory", adminController.listInventory);
router.patch("/inventory/:productId", adminController.adjustInventory);

router.get("/orders", adminController.listOrders);
router.patch("/orders/:id/status", adminController.updateOrderStatus);
router.patch("/orders/:id/assign-partner", adminController.assignPartner);

router.get("/shipments", adminController.listShipments);
router.patch("/shipments/:id", adminController.updateShipment);

router.get("/delivery-partners", adminController.listPartners);
router.post("/delivery-partners", adminController.createPartner);
router.put("/delivery-partners/:id", adminController.updatePartner);
router.patch("/delivery-partners/:id/toggle", adminController.togglePartner);
router.get("/delivery-partners/:id/history", adminController.partnerHistory);

router.get("/reviews", async (_req, res, next) => {
  try {
    const data = await reviewService.listAllReviewsAdmin();
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});
router.patch("/reviews/:id", async (req, res, next) => {
  try {
    const data = await reviewService.toggleApprovalAdmin(req.params.id, req.body?.isApproved);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});
router.delete("/reviews/:id", async (req, res, next) => {
  try {
    const data = await reviewService.deleteReviewAdmin(req.params.id);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get("/backups/summary", async (_req, res, next) => {
  try {
    const summary = await backupService.getSummary();
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

router.get("/backups/monthly-csv", async (req, res, next) => {
  try {
    const nowIst = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const year = Number(req.query.year) || nowIst.getFullYear();
    const month = Number(req.query.month) || nowIst.getMonth() + 1;
    const result = await backupService.exportMonthlyOrdersCsv({ year, month, persist: true });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  } catch (err) {
    return next(err);
  }
});

router.get("/backups/yearly-csv", async (_req, res, next) => {
  try {
    const result = await backupService.exportLastOneYearOrdersCsv({ persist: true });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
    return res.send(result.csv);
  } catch (err) {
    return next(err);
  }
});

router.post("/backups/prune-older-than-1y", requireRole("SUPER_ADMIN"), async (_req, res, next) => {
  try {
    const result = await backupService.archiveAndPruneOlderThanOneYear({ days: 365 });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
