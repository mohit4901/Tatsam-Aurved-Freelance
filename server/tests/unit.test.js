import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

import {
  getBusinessConfig,
  getCategories,
  listProducts,
  suggestProducts,
  getProductDetailBySlug,
} from "../services/catalogService.js";
import {
  calculateCoinRedemption,
  calculateCoinsEarned,
  calculateCouponDiscount,
  calculateShippingAndTotals,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from "../services/orderService.js";
import { isValidOrderTransition } from "../validators/orderValidator.js";
import { sanitizeValue } from "../middleware/security.js";
import { sanitizeProductPayload } from "../validators/adminValidator.js";
import { validateAddressInput, validateRegisterInput } from "../validators/authValidator.js";

test("catalogService returns verified Tatsam Ayurved categories & 26 active products (20 + 6 combos)", async () => {
  const { categories } = await getCategories();
  assert.ok(categories.length >= 6);

  const list = await listProducts({ limit: 50 });
  assert.equal(list.total, 26);
  assert.equal(list.products.length, 26);

  const combosList = await listProducts({ combo: "true", limit: 20 });
  assert.equal(combosList.total, 6);
  for (const c of combosList.products) {
    assert.equal(c.isCombo, true);
  }

  for (const p of list.products) {
    assert.match(p.primaryImage, /^(\/images\/|https:\/\/res\.cloudinary\.com\/)/);
    assert.doesNotMatch(JSON.stringify(p), /avimee/i);
  }
});

test("catalogService pagination, category filter, sorting & suggestions work accurately", async () => {
  const page1 = await listProducts({ page: 1, limit: 6, sort: "price-asc" });
  assert.equal(page1.products.length, 6);
  assert.equal(page1.pages, 5);
  for (let i = 1; i < page1.products.length; i++) {
    assert.ok(page1.products[i].salePrice >= page1.products[i - 1].salePrice);
  }

  const liver = await listProducts({ category: "liver-care", limit: 20 });
  assert.ok(liver.products.length >= 1);
  for (const p of liver.products) {
    assert.equal(p.categorySlug, "liver-care");
  }

  const { suggestions } = await suggestProducts("liv");
  assert.ok(suggestions.length >= 1);

  const detail = await getProductDetailBySlug(listSlugFrom(liver.products[0]));
  assert.ok(detail.product);
  assert.ok(Array.isArray(detail.related));
});

function listSlugFrom(prod) {
  return prod.slug;
}

test("orderService shipping calculation enforces free shipping threshold (₹399)", () => {
  const belowThreshold = calculateShippingAndTotals(
    [{ price: 250, quantity: 1 }],
    { freeShippingThresholdInr: 399, standardShippingChargeInr: 49 }
  );
  assert.equal(belowThreshold.subtotal, 250);
  assert.equal(belowThreshold.shippingCharge, 49);
  assert.equal(belowThreshold.totalAmount, 299);

  const atThreshold = calculateShippingAndTotals(
    [{ price: 399, quantity: 1 }],
    { freeShippingThresholdInr: 399, standardShippingChargeInr: 49 }
  );
  assert.equal(atThreshold.shippingCharge, 0);
  assert.equal(atThreshold.totalAmount, 399);
});

test("Razorpay payment and webhook HMAC-SHA256 signatures verify safely", () => {
  const secret = "test_rzp_secret_12345";
  const orderId = "order_ABC123";
  const paymentId = "pay_XYZ789";
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: validSig, keySecret: secret }),
    true
  );
  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: validSig.slice(0, -2) + "ff",
      keySecret: secret,
    }),
    false
  );
  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: "short", keySecret: secret }),
    false
  );

  const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
  const webhookSig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  assert.equal(verifyWebhookSignature({ rawBody, signature: webhookSig, webhookSecret: secret }), true);
  assert.equal(verifyWebhookSignature({ rawBody, signature: "tampered", webhookSecret: secret }), false);
});

test("Tatsam Coins earning slabs and redemption math match rules (10 coins = ₹1)", () => {
  assert.equal(calculateCoinsEarned(0), 0);
  assert.equal(calculateCoinsEarned(499), 60);
  assert.equal(calculateCoinsEarned(999), 60);
  assert.equal(calculateCoinsEarned(1000), 350);
  assert.equal(calculateCoinsEarned(1999), 350);
  assert.equal(calculateCoinsEarned(2000), 350);
  assert.equal(calculateCoinsEarned(3000), 600);
  assert.equal(calculateCoinsEarned(4499), 600);
  assert.equal(calculateCoinsEarned(5000), 850);
  assert.equal(calculateCoinsEarned(9999), 850);
  assert.equal(calculateCoinsEarned(10000), 1100);
  assert.equal(calculateCoinsEarned(12999), 1100);

  assert.deepEqual(
    calculateCoinRedemption({ useCoins: true, availableCoins: 255, subtotal: 500 }),
    { coinsRedeemed: 250, coinDiscountInr: 25 }
  );
  // Caps at subtotal - 1 so Razorpay payable amount stays >= ₹1
  assert.deepEqual(
    calculateCoinRedemption({ useCoins: true, availableCoins: 5000, subtotal: 100 }),
    { coinsRedeemed: 990, coinDiscountInr: 99 }
  );
  assert.deepEqual(
    calculateCoinRedemption({ useCoins: false, availableCoins: 500, subtotal: 500 }),
    { coinsRedeemed: 0, coinDiscountInr: 0 }
  );
});

test("TATSUM5 coupon calculates 5% off safely and rejects invalid codes", () => {
  assert.deepEqual(calculateCouponDiscount("tatsum5", 1000), {
    valid: true,
    couponCode: "TATSUM5",
    couponDiscountInr: 50,
    discountPercent: 5,
  });
  assert.deepEqual(calculateCouponDiscount(" TATSUM5 ", 999), {
    valid: true,
    couponCode: "TATSUM5",
    couponDiscountInr: 50,
    discountPercent: 5,
  });
  assert.equal(calculateCouponDiscount("FAKE50", 1000).valid, false);
  assert.equal(calculateCouponDiscount("", 1000).valid, false);
});

test("order state transitions reject illegal jumps and allow valid forward transitions", () => {
  assert.equal(isValidOrderTransition("PLACED", "CONFIRMED"), true);
  assert.equal(isValidOrderTransition("CONFIRMED", "SHIPPED"), true);
  assert.equal(isValidOrderTransition("DELIVERED", "CANCELLED"), false);
  assert.equal(isValidOrderTransition("CANCELLED", "CONFIRMED"), false);
  assert.equal(isValidOrderTransition("PLACED", "DELIVERED"), false);
});

test("NoSQL operator sanitizer removes $ operators and dotted keys recursively", () => {
  const malicious = {
    email: { $ne: null },
    "user.role": "SUPER_ADMIN",
    nested: [{ $gt: "" }, { ok: "  clean value\u0000 " }],
  };
  const sanitized = sanitizeValue(malicious);
  assert.deepEqual(sanitized, {
    email: {},
    nested: [{}, { ok: "clean value" }],
  });
});

test("validators reject bad email/pincode/prices cleanly", () => {
  assert.throws(() => validateRegisterInput({ name: "A", email: "bad", password: "123" }));
  assert.throws(() =>
    validateAddressInput({
      fullName: "Mohit",
      phone: "9999999999",
      line1: "Street 1",
      city: "Delhi",
      state: "DL",
      pincode: "12ab",
    })
  );
  const prod = sanitizeProductPayload(
    {
      name: "Sample Pack",
      slug: "sample-pack",
      sku: "TAT-1",
      primaryImage: "/images/x.webp",
      regularPrice: 500,
      salePrice: 400,
    },
    { isCreate: true }
  );
  assert.equal(prod.discountPercentage, 20);
  const cfg = getBusinessConfig();
  assert.equal(cfg.brandName, "Tatsam Ayurved");
});
