import express from "express";
import { orderController } from "../controllers/orderController.js";
import { requireCustomer, requireDB } from "../middleware/auth.js";
import { noStoreCache } from "../middleware/cache.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();
const orderLimiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 40, keyPrefix: "orders" });

router.use(noStoreCache);
router.post("/razorpay/webhook", requireDB, orderController.razorpayWebhook);

router.post("/cod", (_req, res) =>
  res.status(403).json({
    error: "Cash on Delivery is not available. Delivery is processed on verified online payment only.",
  })
);
router.post("/razorpay/create", orderLimiter, requireDB, requireCustomer, orderController.createRazorpay);
router.post("/razorpay/verify", orderLimiter, requireDB, requireCustomer, orderController.verifyRazorpay);
router.get("/my", requireDB, requireCustomer, orderController.myOrders);
router.get("/:id", requireDB, requireCustomer, orderController.orderById);

export default router;
