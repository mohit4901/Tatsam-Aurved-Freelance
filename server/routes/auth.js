import express from "express";
import { authController } from "../controllers/authController.js";
import { requireCustomer, requireDB } from "../middleware/auth.js";
import { noStoreCache } from "../middleware/cache.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 30, keyPrefix: "auth" });

router.use(noStoreCache);
router.post("/register", authLimiter, requireDB, authController.register);
router.post("/login", authLimiter, requireDB, authController.login);
router.get("/me", requireDB, requireCustomer, authController.me);
router.put("/profile", requireDB, requireCustomer, authController.updateProfile);
router.post("/addresses", requireDB, requireCustomer, authController.addAddress);
router.delete("/addresses/:addressId", requireDB, requireCustomer, authController.deleteAddress);
router.post("/wishlist/:productId", requireDB, requireCustomer, authController.toggleWishlist);

export default router;
