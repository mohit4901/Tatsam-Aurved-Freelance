import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";
import Shipment from "../models/Shipment.js";
import User from "../models/User.js";
import WebhookEvent from "../models/WebhookEvent.js";

export const orderRepository = {
  findByIdempotencyKey(userId, idempotencyKey) {
    if (!idempotencyKey) return null;
    return Order.findOne({ user: userId, idempotencyKey }).lean();
  },

  findByRazorpayOrderId(razorpayOrderId) {
    return Order.findOne({ razorpayOrderId });
  },

  async findActiveProductForOrder(item) {
    const query = { isActive: true };
    if (item.productId && mongoose.Types.ObjectId.isValid(item.productId)) {
      query.$or = [{ _id: item.productId }, { slug: item.slug }];
    } else {
      query.slug = item.slug;
    }
    return Product.findOne(query)
      .select("name slug sku regularPrice salePrice sizeQuantity primaryImage stockQuantity variants")
      .lean();
  },

  /**
   * Atomically decrements Product & Inventory stock only when stockQuantity >= qty.
   * Returns true if decremented, false if insufficient stock/concurrent contention.
   */
  async decrementStockAtomic({ productId, quantity, orderNumber }) {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, isActive: true, stockQuantity: { $gte: quantity } },
      { $inc: { stockQuantity: -quantity } },
      { returnDocument: "after" }
    );
    if (!updatedProduct) return false;

    const invRes = await Inventory.updateOne(
      { product: productId, stockQuantity: { $gte: quantity } },
      {
        $inc: { stockQuantity: -quantity },
        $push: {
          history: {
            $each: [
              {
                delta: -quantity,
                reason: "ORDER_PLACED",
                note: `Order ${orderNumber}`,
              },
            ],
            $slice: -50,
          },
        },
      }
    );
    if (invRes.matchedCount === 0) {
      await Inventory.updateOne(
        { product: productId },
        {
          $set: { stockQuantity: updatedProduct.stockQuantity },
          $push: {
            history: {
              $each: [
                {
                  delta: -quantity,
                  reason: "ORDER_PLACED",
                  note: `Order ${orderNumber}`,
                },
              ],
              $slice: -50,
            },
          },
        }
      );
    }
    return true;
  },

  async rollbackStock({ productId, quantity, orderNumber, reason = "ORDER_ROLLBACK" }) {
    await Product.updateOne({ _id: productId }, { $inc: { stockQuantity: quantity } });
    await Inventory.updateOne(
      { product: productId },
      {
        $inc: { stockQuantity: quantity },
        $push: {
          history: {
            $each: [
              {
                delta: quantity,
                reason,
                note: `${reason === "ORDER_CANCELLED_RESTORE" ? "Cancelled" : "Rollback for"} ${orderNumber}`,
              },
            ],
            $slice: -50,
          },
        },
      }
    );
  },

  createOrder(payload) {
    return Order.create(payload);
  },

  getUserCoinsBalance(userId) {
    return User.findById(userId).select("coinsBalance").lean();
  },

  async deductUserCoinsAtomic({ userId, coins, orderNumber }) {
    if (!coins || coins <= 0) return true;
    const res = await User.findOneAndUpdate(
      { _id: userId, coinsBalance: { $gte: coins } },
      {
        $inc: { coinsBalance: -coins },
        $push: {
          coinsHistory: {
            $each: [
              {
                type: "REDEEMED",
                coins: -coins,
                orderNumber,
                note: `Redeemed ₹${coins / 10} discount on Order ${orderNumber}`,
                createdAt: new Date(),
              },
            ],
            $slice: -100,
          },
        },
      },
      { returnDocument: "after" }
    );
    return Boolean(res);
  },

  async creditUserCoins({ userId, coins, orderNumber, type = "EARNED", note }) {
    if (!coins || coins <= 0) return;
    await User.updateOne(
      { _id: userId },
      {
        $inc: { coinsBalance: coins },
        $push: {
          coinsHistory: {
            $each: [
              {
                type,
                coins,
                orderNumber,
                note: note || `Earned on Order ${orderNumber}`,
                createdAt: new Date(),
              },
            ],
            $slice: -100,
          },
        },
      }
    );
  },

  createInitialShipment({ orderId, orderNumber, estimate }) {
    return Shipment.create({
      order: orderId,
      orderNumber,
      status: "PENDING_ASSIGNMENT",
      estimatedDelivery: estimate,
      history: [
        {
          status: "PENDING_ASSIGNMENT",
          location: "Tatsam Ayurved Dispatch Center",
          note: "Order received and queued for dispatch",
        },
      ],
    });
  },

  async findCustomerOrders(userId) {
    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("deliveryPartner", "name code phone")
      .lean();
    if (!orders.length) return [];
    const orderIds = orders.map((o) => o._id);
    const shipments = await Shipment.find({ order: { $in: orderIds } })
      .select("order status trackingNumber estimatedDelivery updatedAt history")
      .lean();
    const shipmentByOrder = Object.fromEntries(shipments.map((s) => [s.order.toString(), s]));
    return orders.map((o) => ({
      ...o,
      shipment: shipmentByOrder[o._id.toString()] || null,
    }));
  },

  async findCustomerOrderById(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, user: userId })
      .populate("deliveryPartner", "name code phone")
      .lean();
    if (!order) return null;
    const shipment = await Shipment.findOne({ order: order._id }).lean();
    return { order, shipment };
  },

  async recordWebhookIfNew({ eventId, eventType, razorpayOrderId, razorpayPaymentId }) {
    try {
      await WebhookEvent.create({ eventId, eventType, razorpayOrderId, razorpayPaymentId });
      return true;
    } catch (err) {
      if (err?.code === 11000) return false;
      throw err;
    }
  },

  deleteWebhookRecord(eventId) {
    return WebhookEvent.deleteOne({ eventId });
  },
};
