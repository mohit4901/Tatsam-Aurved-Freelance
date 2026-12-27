import crypto from "crypto";
import { ENV } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { bumpCatalogEpoch } from "../middleware/cache.js";
import { getBusinessConfig } from "./catalogService.js";
import { orderRepository } from "../repositories/orderRepository.js";
import { validateOrderItems, validateShippingAddress } from "../validators/orderValidator.js";

export const COINS_PER_RUPEE = 10;

export const COUPON_DEFINITIONS = {
  TATSUM5: { code: "TATSUM5", discountPercent: 5 },
};

export function calculateCouponDiscount(code, subtotal = 0) {
  const normalized = String(code || "").trim().toUpperCase();
  const cleanSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!normalized) {
    return { valid: false, couponCode: "", couponDiscountInr: 0, discountPercent: 0 };
  }
  const def = COUPON_DEFINITIONS[normalized];
  if (!def) {
    return { valid: false, couponCode: "", couponDiscountInr: 0, discountPercent: 0 };
  }
  const rawDiscount = Math.round((cleanSubtotal * def.discountPercent) / 100);
  const maxDiscount = Math.max(0, Math.floor(cleanSubtotal) - 1);
  return {
    valid: true,
    couponCode: def.code,
    couponDiscountInr: Math.min(rawDiscount, maxDiscount),
    discountPercent: def.discountPercent,
  };
}

export function calculateCoinsEarned(amount) {
  const clean = Math.max(0, Number(amount) || 0);
  if (clean <= 0) return 0;
  if (clean >= 10000) return 1100;
  if (clean >= 5000) return 850;
  if (clean >= 3000) return 600;
  if (clean >= 1000) return 350;
  return 60;
}

export function calculateCoinRedemption({
  useCoins = false,
  requestedCoins,
  availableCoins = 0,
  subtotal = 0,
} = {}) {
  const avail = Math.max(0, Math.floor(Number(availableCoins) || 0));
  if (!useCoins && !(Number(requestedCoins) > 0)) {
    return { coinsRedeemed: 0, coinDiscountInr: 0 };
  }
  const desired =
    requestedCoins !== undefined && Number(requestedCoins) > 0
      ? Math.floor(Number(requestedCoins))
      : avail;
  const maxRupeesForOrder = Math.max(0, Math.floor(Number(subtotal) || 0) - 1);
  const maxCoinsForOrder = maxRupeesForOrder * COINS_PER_RUPEE;
  const raw = Math.min(avail, desired, maxCoinsForOrder);
  const coinsRedeemed = Math.floor(raw / COINS_PER_RUPEE) * COINS_PER_RUPEE;
  return {
    coinsRedeemed,
    coinDiscountInr: coinsRedeemed / COINS_PER_RUPEE,
  };
}

export function calculateShippingAndTotals(itemsWithPrices, shippingConfig = {}) {
  const threshold = Number(shippingConfig.freeShippingThresholdInr ?? 399);
  const standardCharge = Number(shippingConfig.standardShippingChargeInr ?? 49);
  const subtotal = itemsWithPrices.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCharge = subtotal >= threshold ? 0 : standardCharge;
  return {
    subtotal,
    shippingCharge,
    totalAmount: subtotal + shippingCharge,
  };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, keySecret }) {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expectedSig = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const actualBuf = Buffer.from(String(signature), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const actualBuf = Buffer.from(String(signature), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function fetchRazorpayWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new AppError("Razorpay gateway timed out", 504, "GATEWAY_TIMEOUT");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function computeVerifiedOrderLines(rawItems) {
  const items = validateOrderItems(rawItems);
  const verifiedItems = [];

  for (const item of items) {
    const prod = await orderRepository.findActiveProductForOrder(item);
    if (!prod) {
      throw new AppError(`Product not found or inactive: ${item.name || item.slug}`, 400);
    }
    if (prod.stockQuantity < item.quantity) {
      throw new AppError(`Insufficient stock for ${prod.name}`, 409, "OUT_OF_STOCK");
    }

    const variant = prod.variants?.find((v) => v.label === item.variantLabel);
    const unitPrice = variant ? Number(variant.salePrice) : Number(prod.salePrice);
    const unitMrp = variant ? Number(variant.regularPrice) : Number(prod.regularPrice);

    verifiedItems.push({
      product: prod._id,
      productSlug: prod.slug,
      name: prod.name,
      sku: variant?.sku || prod.sku,
      variantLabel: variant?.label || prod.sizeQuantity,
      image: prod.primaryImage,
      price: unitPrice,
      mrp: unitMrp,
      quantity: item.quantity,
    });
  }

  const cfg = getBusinessConfig();
  const totals = calculateShippingAndTotals(verifiedItems, cfg.shipping);
  const estimate = cfg.shipping?.estimatedDeliveryTime || "3–7 business days";
  return { verifiedItems, ...totals, estimate };
}

async function finalizeOrderAtomically({
  userId,
  idempotencyKey,
  verifiedItems,
  subtotal,
  shippingCharge,
  couponCode = "",
  couponDiscountInr = 0,
  coinsRedeemed = 0,
  coinDiscountInr = 0,
  coinsEarned = 0,
  totalAmount,
  shippingAddress,
  paymentMethod,
  paymentStatus,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  estimate,
}) {
  const safeKey =
    typeof idempotencyKey === "string" && idempotencyKey.trim()
      ? idempotencyKey.trim().slice(0, 128)
      : undefined;

  if (safeKey) {
    const existing = await orderRepository.findByIdempotencyKey(userId, safeKey);
    if (existing) {
      return { order: existing, deduplicated: true };
    }
  }

  const orderNumber = `TAT-${Date.now().toString().slice(-7)}-${Math.floor(100 + Math.random() * 900)}`;
  const reserved = [];
  let coinsDeducted = false;

  try {
    if (coinsRedeemed > 0) {
      const coinOk = await orderRepository.deductUserCoinsAtomic({
        userId,
        coins: coinsRedeemed,
        orderNumber,
      });
      if (!coinOk) {
        throw new AppError("Insufficient Tatsam Coins balance for redemption", 409, "INSUFFICIENT_COINS");
      }
      coinsDeducted = true;
    }

    for (const item of verifiedItems) {
      const ok = await orderRepository.decrementStockAtomic({
        productId: item.product,
        quantity: item.quantity,
        orderNumber,
      });
      if (!ok) {
        throw new AppError(`Insufficient stock for ${item.name}`, 409, "OUT_OF_STOCK");
      }
      reserved.push(item);
    }

    const order = await orderRepository.createOrder({
      orderNumber,
      ...(safeKey ? { idempotencyKey: safeKey } : {}),
      user: userId,
      items: verifiedItems,
      subtotal,
      shippingCharge,
      discountAmount: couponDiscountInr + coinDiscountInr,
      couponCode,
      couponDiscountInr,
      coinsRedeemed,
      coinDiscountInr,
      coinsEarned,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderStatus: paymentMethod === "RAZORPAY" ? "CONFIRMED" : "PLACED",
    });

    await orderRepository.createInitialShipment({
      orderId: order._id,
      orderNumber,
      estimate,
    });

    if (coinsEarned > 0) {
      await orderRepository.creditUserCoins({
        userId,
        coins: coinsEarned,
        orderNumber,
        type: "EARNED",
        note: `Earned ${coinsEarned} coins on Order ${orderNumber}`,
      });
    }

    bumpCatalogEpoch();
    return { order, deduplicated: false };
  } catch (err) {
    for (const item of reserved) {
      await orderRepository
        .rollbackStock({ productId: item.product, quantity: item.quantity, orderNumber })
        .catch(() => {});
    }
    if (coinsDeducted && coinsRedeemed > 0) {
      await orderRepository
        .creditUserCoins({
          userId,
          coins: coinsRedeemed,
          orderNumber,
          type: "REFUNDED",
          note: `Rollback coins for failed Order ${orderNumber}`,
        })
        .catch(() => {});
    }
    if (err?.code === 11000 && safeKey) {
      const existing = await orderRepository.findByIdempotencyKey(userId, safeKey);
      if (existing) return { order: existing, deduplicated: true };
    }
    if (err?.code === 11000 && razorpayOrderId) {
      const existingRp = await orderRepository.findByRazorpayOrderId(razorpayOrderId);
      if (existingRp) return { order: existingRp, deduplicated: true };
    }
    throw err;
  }
}

export const orderService = {
  async placeCodOrder({ userId, body, idempotencyKey }) {
    const safeKey = idempotencyKey || body.idempotencyKey;
    if (safeKey) {
      const existing = await orderRepository.findByIdempotencyKey(userId, safeKey);
      if (existing) return existing;
    }

    const shippingAddress = validateShippingAddress(body.shippingAddress);
    const { verifiedItems, subtotal, shippingCharge, totalAmount, estimate } =
      await computeVerifiedOrderLines(body.items);

    const { order } = await finalizeOrderAtomically({
      userId,
      idempotencyKey: safeKey,
      verifiedItems,
      subtotal,
      shippingCharge,
      totalAmount,
      shippingAddress,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      estimate,
    });
    return order;
  },

  async createRazorpayOrder({ userId, items, useCoins = false, coinsToRedeem, couponCode = "" }) {
    const keyId = ENV.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
    const keySecret = ENV.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new AppError(
        "Razorpay is not configured yet. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET or use Cash on Delivery.",
        503,
        "PAYMENT_UNCONFIGURED"
      );
    }

    const { subtotal, shippingCharge, totalAmount } = await computeVerifiedOrderLines(items);
    const cleanCouponInput = String(couponCode || "").trim().toUpperCase();
    const couponCalc = calculateCouponDiscount(cleanCouponInput, subtotal);
    if (cleanCouponInput && !couponCalc.valid) {
      throw new AppError("Invalid coupon code", 400, "INVALID_COUPON");
    }
    const appliedCouponCode = couponCalc.valid ? couponCalc.couponCode : "";
    const couponDiscountInr = couponCalc.valid ? couponCalc.couponDiscountInr : 0;

    let redeemed = 0;
    let coinDiscountInr = 0;

    if (userId && (useCoins || Number(coinsToRedeem) > 0)) {
      const userDoc = await orderRepository.getUserCoinsBalance(userId);
      const calc = calculateCoinRedemption({
        useCoins,
        requestedCoins: coinsToRedeem,
        availableCoins: userDoc?.coinsBalance || 0,
        subtotal: Math.max(1, subtotal - couponDiscountInr),
      });
      redeemed = calc.coinsRedeemed;
      coinDiscountInr = calc.coinDiscountInr;
    }

    const payableAmount = Math.max(1, subtotal + shippingCharge - couponDiscountInr - coinDiscountInr);
    const coinsEarned = calculateCoinsEarned(subtotal);

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rpRes = await fetchRazorpayWithTimeout("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(payableAmount * 100),
        currency: "INR",
        receipt: `tat_rcpt_${Date.now()}`,
        notes: {
          userId: String(userId || ""),
          coinsToRedeem: String(redeemed),
          couponCode: appliedCouponCode,
        },
      }),
    });

    const rpData = await rpRes.json();
    if (!rpRes.ok) {
      throw new AppError(rpData?.error?.description || "Razorpay order creation failed", 502);
    }
    return {
      razorpayOrderId: rpData.id,
      amount: rpData.amount,
      currency: rpData.currency,
      keyId,
      couponCode: appliedCouponCode,
      couponDiscountInr,
      coinsRedeemed: redeemed,
      coinDiscountInr,
      coinsEarned,
      originalTotal: totalAmount,
      payableAmount,
    };
  },

  async verifyRazorpayAndCreateOrder({ userId, body, idempotencyKey }) {
    const keyId = ENV.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
    const keySecret = ENV.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret || !keyId) {
      throw new AppError("Razorpay is not configured on the server", 503);
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, shippingAddress } =
      body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw new AppError("Missing Razorpay verification parameters", 400);
    }

    // Return existing order immediately on duplicate Razorpay callback
    const existingOrder = await orderRepository.findByRazorpayOrderId(razorpay_order_id);
    if (existingOrder) {
      if (existingOrder.user.toString() !== String(userId)) {
        throw new AppError("Order ownership mismatch", 403);
      }
      return existingOrder;
    }

    const valid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      keySecret,
    });
    if (!valid) {
      throw new AppError("Payment verification failed: invalid signature", 400, "INVALID_SIGNATURE");
    }

    const cleanAddress = validateShippingAddress(shippingAddress);
    const { verifiedItems, subtotal, shippingCharge, totalAmount, estimate } =
      await computeVerifiedOrderLines(items);

    // Confirm authorized/captured payment amount & currency directly with Razorpay API
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rpOrderRes = await fetchRazorpayWithTimeout(
      `https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpay_order_id)}`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const rpOrder = await rpOrderRes.json();
    if (!rpOrderRes.ok) {
      throw new AppError("Unable to verify payment amount with Razorpay", 502);
    }

    // Confirm Razorpay order belongs to this user when notes.userId was recorded by our server
    if (rpOrder.notes?.userId && String(rpOrder.notes.userId) !== String(userId)) {
      throw new AppError("Payment order ownership mismatch", 403, "ORDER_OWNER_MISMATCH");
    }

    // Coupon & Coins redeemed are strictly read from server-set Razorpay order notes (tamper-proof)
    const noteCoupon = String(rpOrder.notes?.couponCode || "").trim().toUpperCase();
    const couponCalc = calculateCouponDiscount(noteCoupon, subtotal);
    const appliedCouponCode = couponCalc.valid ? couponCalc.couponCode : "";
    const couponDiscountInr = couponCalc.valid ? couponCalc.couponDiscountInr : 0;

    const noteCoins = Math.max(0, Math.floor(Number(rpOrder.notes?.coinsToRedeem || 0)));
    const coinsRedeemed = Math.floor(noteCoins / COINS_PER_RUPEE) * COINS_PER_RUPEE;
    const coinDiscountInr = coinsRedeemed / COINS_PER_RUPEE;
    const finalTotalAmount = Math.max(1, subtotal + shippingCharge - couponDiscountInr - coinDiscountInr);
    const expectedPaise = Math.round(finalTotalAmount * 100);
    const coinsEarned = calculateCoinsEarned(subtotal);

    if (rpOrder.currency !== "INR" || Number(rpOrder.amount) !== expectedPaise) {
      throw new AppError("Payment amount mismatch", 400, "AMOUNT_MISMATCH");
    }
    if (rpOrder.status !== "paid" && Number(rpOrder.amount_paid || 0) < expectedPaise) {
      throw new AppError(
        "Razorpay payment has not been completed yet. Order will only be created after payment.",
        400,
        "PAYMENT_NOT_CAPTURED"
      );
    }

    const { order } = await finalizeOrderAtomically({
      userId,
      idempotencyKey: idempotencyKey || razorpay_order_id,
      verifiedItems,
      subtotal,
      shippingCharge,
      couponCode: appliedCouponCode,
      couponDiscountInr,
      coinsRedeemed,
      coinDiscountInr,
      coinsEarned,
      totalAmount: finalTotalAmount,
      shippingAddress: cleanAddress,
      paymentMethod: "RAZORPAY",
      paymentStatus: "PAID",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      estimate,
    });
    return order;
  },

  async processRazorpayWebhook({ rawBody, signature, eventIdHeader }) {
    const webhookSecret = ENV.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new AppError("Razorpay webhook secret is not configured", 503);
    }
    if (!verifyWebhookSignature({ rawBody, signature, webhookSecret })) {
      throw new AppError("Invalid webhook signature", 401, "INVALID_WEBHOOK_SIG");
    }

    const payload = JSON.parse(rawBody.toString("utf8"));
    const paymentEntity = payload?.payload?.payment?.entity;
    const refundEntity = payload?.payload?.refund?.entity;
    const razorpayOrderId = paymentEntity?.order_id || refundEntity?.order_id || "";
    const razorpayPaymentId = paymentEntity?.id || refundEntity?.payment_id || "";
    const eventType = payload?.event || "unknown";
    const eventId =
      eventIdHeader || `${eventType}:${razorpayOrderId}:${razorpayPaymentId}`;

    const isNew = await orderRepository.recordWebhookIfNew({
      eventId,
      eventType,
      razorpayOrderId,
      razorpayPaymentId,
    });
    if (!isNew) {
      return { ok: true, duplicate: true };
    }

    try {
      if (razorpayOrderId && eventType === "payment.captured") {
        const order = await orderRepository.findByRazorpayOrderId(razorpayOrderId);
        if (order && order.paymentStatus !== "PAID") {
          order.paymentStatus = "PAID";
          if (order.orderStatus === "PLACED") order.orderStatus = "CONFIRMED";
          order.razorpayPaymentId = razorpayPaymentId || order.razorpayPaymentId;
          await order.save();
        }
      } else if (razorpayOrderId && eventType === "payment.failed") {
        const order = await orderRepository.findByRazorpayOrderId(razorpayOrderId);
        if (order && order.paymentStatus === "PENDING") {
          order.paymentStatus = "FAILED";
          await order.save();
        }
      } else if (razorpayOrderId && eventType === "refund.processed") {
        const order = await orderRepository.findByRazorpayOrderId(razorpayOrderId);
        if (order) {
          order.paymentStatus = "REFUNDED";
          await order.save();
        }
      }
      return { ok: true, duplicate: false };
    } catch (err) {
      await orderRepository.deleteWebhookRecord(eventId).catch(() => {});
      throw err;
    }
  },

  getMyOrders(userId) {
    return orderRepository.findCustomerOrders(userId);
  },

  async getOrderDetails(orderId, userId) {
    const result = await orderRepository.findCustomerOrderById(orderId, userId);
    if (!result) throw new AppError("Order not found", 404);
    return result;
  },
};
