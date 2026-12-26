import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import { createApp } from "../app.js";
import { requireAdmin, requireCustomer, requireRole, signToken } from "../middleware/auth.js";
import { bumpCatalogEpoch, getCatalogEpoch } from "../middleware/cache.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { orderRepository } from "../repositories/orderRepository.js";
import { orderService } from "../services/orderService.js";
import { ENV } from "../config/env.js";
import crypto from "node:crypto";
import {
  sanitizeCategoryPayload,
  sanitizeDeliveryPartnerPayload,
} from "../validators/adminValidator.js";
import { optimizeImageUrl } from "../../client/src/utils/imageUrl.js";

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

test("HTTP integration: public catalog endpoints emit caching & security headers cleanly", async () => {
  const app = createApp({ distDir: "/nonexistent_dist_dir_test" });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(healthRes.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.ok(healthRes.headers.get("x-response-time"));
    assert.equal(healthRes.headers.get("cache-control"), "no-store");
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.brand, "Tatsam Ayurved");

    if (process.env.MONGODB_URI) {
      const strictHealth = await fetch(`${base}/api/health?ready=true`);
      assert.equal(strictHealth.status, 503);
    }

    const prodRes = await fetch(`${base}/api/products?limit=5`);
    assert.equal(prodRes.status, 200);
    assert.match(prodRes.headers.get("cache-control"), /public, max-age=60/);
    assert.ok(prodRes.headers.get("x-catalog-version"));
    const prodJson = await prodRes.json();
    assert.equal(prodJson.products.length, 5);
    assert.equal(prodJson.total, 26);

    const comboRes = await fetch(`${base}/api/products?combo=true&limit=10`);
    assert.equal(comboRes.status, 200);
    const comboJson = await comboRes.json();
    assert.equal(comboJson.total, 6);

    const slug = prodJson.products[0].slug;
    const detailRes = await fetch(`${base}/api/products/${slug}`);
    assert.equal(detailRes.status, 200);
    const detailJson = await detailRes.json();
    assert.equal(detailJson.product.slug, slug);

    const missRes = await fetch(`${base}/api/products/no-such-tatsam-sku`);
    assert.equal(missRes.status, 404);

    const codDisabledRes = await fetch(`${base}/api/orders/cod`, { method: "POST" });
    assert.equal(codDisabledRes.status, 403);
  } finally {
    await new Promise((res) => server.close(res));
  }
});

test("Security: JWT RBAC blocks missing, tampered, and cross-role tokens", async () => {
  const customerToken = signToken({ id: "u1", email: "c@test.in", role: "CUSTOMER" });
  const adminToken = signToken({ id: "a1", email: "a@test.in", role: "ADMIN" });

  // Missing token -> 401
  const resNoAuth = createMockRes();
  let nextCalled = false;
  await requireAdmin({ headers: {} }, resNoAuth, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resNoAuth.statusCode, 401);

  // Customer token attempting Admin route -> 403
  const resCustomerOnAdmin = createMockRes();
  await requireAdmin(
    { headers: { authorization: `Bearer ${customerToken}` } },
    resCustomerOnAdmin,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, false);
  assert.equal(resCustomerOnAdmin.statusCode, 403);

  // Invalid JWT -> 401
  const resInvalid = createMockRes();
  requireCustomer({ headers: { authorization: "Bearer tampered.jwt.token" } }, resInvalid, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(resInvalid.statusCode, 401);

  // Valid admin token -> passes when DB disconnected (unit guard), blocked on SUPER_ADMIN-only route
  const reqAdmin = { headers: { authorization: `Bearer ${adminToken}` } };
  const resAdminOk = createMockRes();
  await requireAdmin(reqAdmin, resAdminOk, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(reqAdmin.admin.role, "ADMIN");

  const resRoleDenied = createMockRes();
  let roleNext = false;
  requireRole("SUPER_ADMIN")(reqAdmin, resRoleDenied, () => {
    roleNext = true;
  });
  assert.equal(roleNext, false);
  assert.equal(resRoleDenied.statusCode, 403);
});

test("Rate limiter blocks abusive bursts with HTTP 429 and Retry-After", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 3, keyPrefix: "test" });
  const req = { ip: "127.0.0.99" };

  for (let i = 0; i < 3; i++) {
    let passed = false;
    const res = createMockRes();
    limiter(req, res, () => {
      passed = true;
    });
    assert.equal(passed, true);
  }

  const blockedRes = createMockRes();
  let passed4 = false;
  limiter(req, blockedRes, () => {
    passed4 = true;
  });
  assert.equal(passed4, false);
  assert.equal(blockedRes.statusCode, 429);
  assert.ok(blockedRes.headers["Retry-After"]);
});

test("Catalog epoch cache version increments cleanly on invalidation", () => {
  const before = getCatalogEpoch();
  const after = bumpCatalogEpoch();
  assert.equal(after, before + 1);
});

test("Concurrency & Payment Idempotency: last-stock atomicity and duplicate Razorpay callback guard", async () => {
  const origFindProd = orderRepository.findActiveProductForOrder;
  const origDecr = orderRepository.decrementStockAtomic;
  const origCreateOrder = orderRepository.createOrder;
  const origCreateShip = orderRepository.createInitialShipment;
  const origFindRp = orderRepository.findByRazorpayOrderId;
  const origFindKey = orderRepository.findByIdempotencyKey;
  const origRollback = orderRepository.rollbackStock;

  let stock = 1;
  let createdCount = 0;

  orderRepository.findActiveProductForOrder = async () => ({
    _id: "p1",
    slug: "liv-pure-ds-syrup",
    name: "Liv Pure DS Syrup",
    sku: "TAT-01",
    salePrice: 399,
    regularPrice: 499,
    sizeQuantity: "500 ml",
    primaryImage: "/images/products/liv-pure-ds-syrup/primary.webp",
    stockQuantity: stock,
    variants: [],
  });
  orderRepository.decrementStockAtomic = async ({ quantity }) => {
    if (stock < quantity) return false;
    stock -= quantity;
    return true;
  };
  orderRepository.rollbackStock = async ({ quantity }) => {
    stock += quantity;
  };
  orderRepository.createOrder = async (payload) => {
    createdCount += 1;
    return { _id: `ord_${createdCount}`, ...payload };
  };
  orderRepository.createInitialShipment = async () => ({ _id: "ship_1" });
  orderRepository.findByIdempotencyKey = async () => null;
  orderRepository.findByRazorpayOrderId = async (rpId) =>
    rpId === "order_DUP_123"
      ? { _id: "ord_existing", user: "u1", razorpayOrderId: "order_DUP_123", paymentStatus: "PAID" }
      : null;

  try {
    const validAddr = {
      fullName: "Test Buyer",
      phone: "9876543210",
      line1: "12 Wellness Marg",
      city: "Delhi",
      state: "Delhi",
      pincode: "110001",
    };

    // Concurrent checkout race for last 1 unit
    const results = await Promise.allSettled([
      orderService.placeCodOrder({
        userId: "u1",
        body: { items: [{ slug: "liv-pure-ds-syrup", quantity: 1 }], shippingAddress: validAddr },
      }),
      orderService.placeCodOrder({
        userId: "u2",
        body: { items: [{ slug: "liv-pure-ds-syrup", quantity: 1 }], shippingAddress: validAddr },
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
    assert.equal(stock, 0);
    assert.equal(createdCount, 1);

    // Duplicate Razorpay verify callback returns existing order cleanly without re-creating
    process.env.RAZORPAY_KEY_ID = "rzp_test_key";
    process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret";
    const dupOrder = await orderService.verifyRazorpayAndCreateOrder({
      userId: "u1",
      body: {
        razorpay_order_id: "order_DUP_123",
        razorpay_payment_id: "pay_1",
        razorpay_signature: "sig",
        items: [{ slug: "liv-pure-ds-syrup", quantity: 1 }],
        shippingAddress: validAddr,
      },
    });
    assert.equal(dupOrder._id, "ord_existing");
    assert.equal(createdCount, 1);

    // Unpaid Razorpay order (status: "created", amount_paid: 0) MUST NOT create an order
    stock = 5;
    const secretForSig = ENV.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET;
    const unpaidSig = crypto
      .createHmac("sha256", secretForSig)
      .update("order_UNPAID_999|pay_unpaid")
      .digest("hex");
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        id: "order_UNPAID_999",
        amount: 39900,
        amount_paid: 0,
        currency: "INR",
        status: "created",
      }),
    });
    try {
      await assert.rejects(
        () =>
          orderService.verifyRazorpayAndCreateOrder({
            userId: "u1",
            body: {
              razorpay_order_id: "order_UNPAID_999",
              razorpay_payment_id: "pay_unpaid",
              razorpay_signature: unpaidSig,
              items: [{ slug: "liv-pure-ds-syrup", quantity: 1 }],
              shippingAddress: validAddr,
            },
          }),
        { code: "PAYMENT_NOT_CAPTURED" }
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  } finally {
    orderRepository.findActiveProductForOrder = origFindProd;
    orderRepository.decrementStockAtomic = origDecr;
    orderRepository.createOrder = origCreateOrder;
    orderRepository.createInitialShipment = origCreateShip;
    orderRepository.findByRazorpayOrderId = origFindRp;
    orderRepository.findByIdempotencyKey = origFindKey;
    orderRepository.rollbackStock = origRollback;
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
  }
});

test("Admin validators strip non-allowlisted mass-assignment fields & Cloudinary helper works", () => {
  const cleanCat = sanitizeCategoryPayload(
    { name: "Liver Care", slug: "liver-care", _id: "hacked", __v: 99 },
    { isCreate: true }
  );
  assert.deepEqual(cleanCat, { name: "Liver Care", slug: "liver-care" });

  const cleanPartner = sanitizeDeliveryPartnerPayload(
    { name: "Express", code: "EXP1", phone: "9999999999", totalAssigned: 9999 },
    { isCreate: true }
  );
  assert.equal(cleanPartner.totalAssigned, undefined);

  assert.equal(
    optimizeImageUrl("/images/products/liv-pure-ds-syrup/primary.webp", { width: 640 }),
    "/images/products/liv-pure-ds-syrup/primary.webp"
  );
  assert.equal(
    optimizeImageUrl("https://res.cloudinary.com/demo/image/upload/v1/tatsam/bottle.jpg", {
      width: 640,
    }),
    "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640,c_limit/v1/tatsam/bottle.jpg"
  );
});
