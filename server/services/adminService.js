import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Inventory from "../models/Inventory.js";
import Order from "../models/Order.js";
import Shipment from "../models/Shipment.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import { clearAdminStatusCache, signToken } from "../middleware/auth.js";
import { bumpCatalogEpoch } from "../middleware/cache.js";
import { AppError } from "../middleware/errorHandler.js";
import { orderRepository } from "../repositories/orderRepository.js";
import { validateLoginInput } from "../validators/authValidator.js";
import {
  sanitizeCategoryPayload,
  sanitizeDeliveryPartnerPayload,
  sanitizeProductPayload,
  validateOrderStatusPatch,
  validateShipmentPatch,
} from "../validators/adminValidator.js";
import { isValidOrderTransition, ORDER_TRANSITIONS } from "../validators/orderValidator.js";

function parsePageLimit(query = {}, defaultLimit = 50) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export const adminService = {
  async loginAdmin(body) {
    const { email, password } = validateLoginInput(body);
    const admin = await Admin.findOne({ email, isActive: true });
    if (!admin) throw new AppError("Invalid admin credentials", 401);
    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) throw new AppError("Invalid admin credentials", 401);

    admin.lastLoginAt = new Date();
    await admin.save();
    clearAdminStatusCache(admin._id);

    const token = signToken({
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    });
    return {
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    };
  },

  async getDashboardStats() {
    const [
      totalProducts,
      activeProducts,
      totalCategories,
      lowStockCount,
      totalOrders,
      activePartners,
      revenueAgg,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments({ isActive: true }),
      Inventory.countDocuments({ $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] } }),
      Order.countDocuments(),
      DeliveryPartner.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: "CANCELLED" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.find()
        .select("orderNumber totalAmount orderStatus paymentMethod paymentStatus deliveryPartner createdAt shippingAddress.fullName")
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("deliveryPartner", "name code")
        .lean(),
    ]);

    return {
      stats: {
        totalProducts,
        activeProducts,
        totalCategories,
        lowStockCount,
        totalOrders,
        activePartners,
        totalRevenue: revenueAgg[0]?.total || 0,
      },
      recentOrders,
    };
  },

  async listProducts(query) {
    const { page, limit, skip } = parsePageLimit(query, 50);
    const [products, total] = await Promise.all([
      Product.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Product.countDocuments(),
    ]);
    return { products, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },

  async createProduct(body) {
    const clean = sanitizeProductPayload(body, { isCreate: true });
    const cat = await Category.findOne({
      $or: [{ _id: clean.category || null }, { slug: clean.categorySlug || "" }],
    }).lean();

    const product = await Product.create({
      ...clean,
      category: cat?._id || clean.category,
      categorySlug: cat?.slug || clean.categorySlug,
      categoryName: cat?.name || clean.categoryName,
    });

    await Inventory.create({
      product: product._id,
      sku: product.sku,
      stockQuantity: Number(product.stockQuantity) || 0,
      history: [
        { delta: Number(product.stockQuantity) || 0, reason: "INITIAL_STOCK", note: "Created via Admin" },
      ],
    });
    bumpCatalogEpoch();
    return product;
  },

  async updateProduct(productId, rawBody) {
    const body = sanitizeProductPayload(rawBody);
    if (body.categorySlug) {
      const cat = await Category.findOne({ slug: body.categorySlug }).lean();
      if (cat) {
        body.category = cat._id;
        body.categoryName = cat.name;
      }
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { $set: body },
      { returnDocument: "after" }
    );
    if (!product) throw new AppError("Product not found", 404);

    if (body.stockQuantity !== undefined) {
      await Inventory.findOneAndUpdate(
        { product: product._id },
        {
          $set: { stockQuantity: Number(body.stockQuantity), sku: product.sku },
          $push: {
            history: {
              $each: [
                {
                  delta: 0,
                  reason: "PRODUCT_EDIT_SYNC",
                  note: `Stock synced to ${Number(body.stockQuantity)} via Admin product update`,
                },
              ],
              $slice: -50,
            },
          },
        },
        { upsert: true }
      );
    }
    bumpCatalogEpoch();
    return product;
  },

  async deleteOrArchiveProduct(productId, hardDelete = false) {
    if (hardDelete) {
      await Product.findByIdAndDelete(productId);
      await Inventory.deleteOne({ product: productId });
      bumpCatalogEpoch();
      return { deleted: true };
    }
    const product = await Product.findByIdAndUpdate(
      productId,
      { $set: { isActive: false } },
      { returnDocument: "after" }
    );
    if (!product) throw new AppError("Product not found", 404);
    bumpCatalogEpoch();
    return { archived: true, product };
  },

  listCategories() {
    return Category.find().sort({ displayOrder: 1 }).lean();
  },

  async createCategory(body) {
    const clean = sanitizeCategoryPayload(body, { isCreate: true });
    const cat = await Category.create(clean);
    bumpCatalogEpoch();
    return cat;
  },

  async updateCategory(id, body) {
    const clean = sanitizeCategoryPayload(body);
    const cat = await Category.findByIdAndUpdate(
      id,
      { $set: clean },
      { returnDocument: "after" }
    );
    if (!cat) throw new AppError("Category not found", 404);
    bumpCatalogEpoch();
    return cat;
  },

  async deleteCategory(id) {
    await Category.findByIdAndDelete(id);
    bumpCatalogEpoch();
    return { deleted: true };
  },

  async listInventory(query) {
    const { page, limit, skip } = parsePageLimit(query, 50);
    const [inventory, total] = await Promise.all([
      Inventory.find()
        .populate("product", "name slug categoryName primaryImage salePrice isActive")
        .sort({ stockQuantity: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Inventory.countDocuments(),
    ]);
    return { inventory, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },

  async adjustInventory(productId, { stockQuantity, lowStockThreshold, note }) {
    const inv = await Inventory.findOne({ product: productId });
    if (!inv) throw new AppError("Inventory record not found", 404);

    const prev = inv.stockQuantity;
    const nextQty = stockQuantity !== undefined ? Math.max(0, Number(stockQuantity)) : prev;
    const delta = nextQty - prev;

    inv.stockQuantity = nextQty;
    if (lowStockThreshold !== undefined) inv.lowStockThreshold = Math.max(0, Number(lowStockThreshold));
    if (delta !== 0) {
      inv.history.push({
        delta,
        reason: "ADMIN_ADJUSTMENT",
        note: note || "Manual update in Admin Panel",
      });
    }
    await inv.save();
    await Product.updateOne({ _id: productId }, { $set: { stockQuantity: nextQty } });
    bumpCatalogEpoch();
    return inv;
  },

  async listOrders(query) {
    const { page, limit, skip } = parsePageLimit(query, 50);
    const filter = query.status ? { orderStatus: query.status } : {};
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .select("-razorpaySignature")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email phone")
        .populate("deliveryPartner", "name code phone")
        .lean(),
      Order.countDocuments(filter),
    ]);
    return { orders, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },

  async updateOrderStatus(orderId, body) {
    const { orderStatus, paymentStatus } = validateOrderStatusPatch(body);

    if (!orderStatus) {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { $set: paymentStatus ? { paymentStatus } : {} },
        { returnDocument: "after" }
      );
      if (!order) throw new AppError("Order not found", 404);
      return order;
    }

    const existingCheck = await Order.findById(orderId).select("orderStatus paymentMethod paymentStatus").lean();
    if (!existingCheck) throw new AppError("Order not found", 404);

    const dispatchStatuses = ["CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
    const effectivePaymentStatus = paymentStatus || existingCheck.paymentStatus;
    if (
      dispatchStatuses.includes(orderStatus) &&
      (effectivePaymentStatus === "FAILED" ||
        (existingCheck.paymentMethod === "RAZORPAY" && effectivePaymentStatus !== "PAID"))
    ) {
      throw new AppError(
        "Cannot process or dispatch order: payment has failed or is not completed.",
        400,
        "UNPAID_ORDER_BLOCKED"
      );
    }

    const allowedFromStatuses = Object.entries(ORDER_TRANSITIONS)
      .filter(([from, targets]) => targets.includes(orderStatus) && (orderStatus !== "CANCELLED" || from !== "CANCELLED"))
      .map(([from]) => from);

    const prevOrder = await Order.findOneAndUpdate(
      { _id: orderId, orderStatus: { $in: allowedFromStatuses } },
      {
        $set: {
          orderStatus,
          ...(paymentStatus ? { paymentStatus } : {}),
        },
      },
      { returnDocument: "before" }
    );

    if (!prevOrder) {
      const existing = await Order.findById(orderId);
      if (!existing) throw new AppError("Order not found", 404);

      if (existing.orderStatus === orderStatus) {
        if (paymentStatus && existing.paymentStatus !== paymentStatus) {
          existing.paymentStatus = paymentStatus;
          await existing.save();
        }
        if (orderStatus === "DELIVERED") {
          await Shipment.updateOne(
            { order: existing._id, status: { $ne: "DELIVERED" } },
            { $set: { status: "DELIVERED" } }
          );
        }
        return existing;
      }
      throw new AppError(
        `Invalid order transition from ${existing.orderStatus} to ${orderStatus}`,
        400,
        "INVALID_ORDER_TRANSITION"
      );
    }

    // Keep linked Shipment in sync when Admin updates Order Status from Orders tab
    const shipmentStatusMap = {
      PACKED: "PICKED_UP",
      SHIPPED: "IN_TRANSIT",
      OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
      DELIVERED: "DELIVERED",
      CANCELLED: "RETURNED",
    };
    const nextShipmentStatus = shipmentStatusMap[orderStatus];
    if (nextShipmentStatus) {
      const prevShipment = await Shipment.findOneAndUpdate(
        { order: prevOrder._id },
        {
          $set: { status: nextShipmentStatus },
          $push: {
            history: {
              $each: [
                {
                  status: nextShipmentStatus,
                  location: nextShipmentStatus === "DELIVERED" ? "Delivered to Customer" : "Admin Update",
                  note: `Synced from order status: ${orderStatus}`,
                },
              ],
              $slice: -30,
            },
          },
        },
        { returnDocument: "before" }
      );
      if (
        nextShipmentStatus === "DELIVERED" &&
        prevShipment &&
        prevShipment.status !== "DELIVERED" &&
        prevShipment.deliveryPartner
      ) {
        await DeliveryPartner.updateOne(
          { _id: prevShipment.deliveryPartner },
          { $inc: { totalDelivered: 1 } }
        );
      }
    }

    // Restore stock atomically once (only the single caller that won PLACED/CONFIRMED/PACKED -> CANCELLED)
    if (orderStatus === "CANCELLED" && prevOrder.orderStatus !== "CANCELLED") {
      for (const item of prevOrder.items || []) {
        if (item.product) {
          await orderRepository.rollbackStock({
            productId: item.product,
            quantity: item.quantity,
            orderNumber: prevOrder.orderNumber,
            reason: "ORDER_CANCELLED_RESTORE",
          });
        }
      }
      bumpCatalogEpoch();
    }

    return Order.findById(orderId).lean();
  },

  async assignDeliveryPartner(orderId, { deliveryPartnerId, trackingNumber, note }) {
    const [order, partner] = await Promise.all([
      Order.findById(orderId),
      DeliveryPartner.findById(deliveryPartnerId),
    ]);
    if (!order) throw new AppError("Order not found", 404);
    if (!partner) throw new AppError("Delivery partner not found", 404);
    if (
      order.paymentStatus === "FAILED" ||
      (order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID")
    ) {
      throw new AppError(
        "Cannot assign delivery partner: payment for this order is failed or unpaid.",
        400,
        "UNPAID_ORDER_BLOCKED"
      );
    }

    const isReassign = Boolean(order.deliveryPartner);
    order.deliveryPartner = partner._id;
    if (order.orderStatus === "PLACED") order.orderStatus = "CONFIRMED";
    await order.save();

    await DeliveryPartner.updateOne({ _id: partner._id }, { $inc: { totalAssigned: 1 } });

    const shipment = await Shipment.findOneAndUpdate(
      { order: order._id },
      {
        $set: {
          deliveryPartner: partner._id,
          status: "ASSIGNED",
          ...(trackingNumber ? { trackingNumber } : {}),
        },
        $push: {
          history: {
            $each: [
              {
                status: "ASSIGNED",
                location: "Dispatch Hub",
                note:
                  note || `${isReassign ? "Reassigned" : "Assigned"} to ${partner.name} (${partner.code})`,
              },
            ],
            $slice: -30,
          },
        },
      },
      { new: true, upsert: true }
    );
    return { order, shipment };
  },

  async listShipments(query) {
    const { page, limit, skip } = parsePageLimit(query, 50);
    const [shipments, total] = await Promise.all([
      Shipment.find()
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("deliveryPartner", "name code phone")
        .populate("order", "orderNumber totalAmount shippingAddress paymentMethod orderStatus")
        .lean(),
      Shipment.countDocuments(),
    ]);
    return { shipments, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },

  async updateShipment(shipmentId, body) {
    const { status, trackingNumber, location, note } = validateShipmentPatch(body);
    const shipment = await Shipment.findById(shipmentId);
    if (!shipment) throw new AppError("Shipment not found", 404);

    const prevStatus = shipment.status;
    if (status) shipment.status = status;
    if (trackingNumber !== undefined) shipment.trackingNumber = trackingNumber;
    shipment.history.push({
      status: status || shipment.status,
      location: location || "In Transit",
      note: note || `Status updated to ${status || shipment.status}`,
    });
    await shipment.save();

    const orderStatusMap = {
      ASSIGNED: "CONFIRMED",
      PICKED_UP: "PACKED",
      IN_TRANSIT: "SHIPPED",
      OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
      DELIVERED: "DELIVERED",
    };
    if (status && orderStatusMap[status]) {
      await Order.updateOne({ _id: shipment.order }, { $set: { orderStatus: orderStatusMap[status] } });
    }
    if (status === "DELIVERED" && prevStatus !== "DELIVERED" && shipment.deliveryPartner) {
      await DeliveryPartner.updateOne({ _id: shipment.deliveryPartner }, { $inc: { totalDelivered: 1 } });
    }
    return shipment;
  },

  listDeliveryPartners() {
    return DeliveryPartner.find().sort({ createdAt: -1 }).lean();
  },

  createDeliveryPartner(body) {
    const clean = sanitizeDeliveryPartnerPayload(body, { isCreate: true });
    return DeliveryPartner.create(clean);
  },

  async updateDeliveryPartner(id, body) {
    const clean = sanitizeDeliveryPartnerPayload(body);
    const partner = await DeliveryPartner.findByIdAndUpdate(
      id,
      { $set: clean },
      { returnDocument: "after" }
    );
    if (!partner) throw new AppError("Partner not found", 404);
    return partner;
  },

  async toggleDeliveryPartner(id) {
    const partner = await DeliveryPartner.findById(id);
    if (!partner) throw new AppError("Partner not found", 404);
    partner.isActive = !partner.isActive;
    await partner.save();
    return partner;
  },

  getPartnerHistory(partnerId) {
    return Shipment.find({ deliveryPartner: partnerId })
      .sort({ updatedAt: -1 })
      .limit(50)
      .populate("order", "orderNumber totalAmount shippingAddress")
      .lean();
  },
};
