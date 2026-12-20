import { AppError } from "../middleware/errorHandler.js";

export const ORDER_TRANSITIONS = {
  PLACED: ["PLACED", "CONFIRMED", "PACKED", "CANCELLED"],
  CONFIRMED: ["CONFIRMED", "PACKED", "SHIPPED", "CANCELLED"],
  PACKED: ["PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "CANCELLED"],
  SHIPPED: ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["OUT_FOR_DELIVERY", "SHIPPED", "DELIVERED"],
  DELIVERED: ["DELIVERED"],
  CANCELLED: ["CANCELLED"],
};

export function isValidOrderTransition(fromStatus, toStatus) {
  const allowed = ORDER_TRANSITIONS[fromStatus];
  if (!allowed) return false;
  return allowed.includes(toStatus);
}

export function validateShippingAddress(addr = {}) {
  if (
    !addr?.fullName ||
    !addr?.phone ||
    !addr?.line1 ||
    !addr?.city ||
    !addr?.state ||
    !addr?.pincode
  ) {
    throw new AppError("Complete shipping address is required", 400);
  }
  if (!/^\d{6}$/.test(String(addr.pincode).trim())) {
    throw new AppError("Please enter a valid 6-digit delivery pincode", 400);
  }
  return {
    fullName: String(addr.fullName).trim(),
    phone: String(addr.phone).trim(),
    line1: String(addr.line1).trim(),
    line2: addr.line2 ? String(addr.line2).trim() : "",
    city: String(addr.city).trim(),
    state: String(addr.state).trim(),
    pincode: String(addr.pincode).trim(),
  };
}

export function validateOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("Order must contain at least one item", 400);
  }
  if (items.length > 30) {
    throw new AppError("Maximum 30 distinct line items allowed per order", 400);
  }
  return items.map((item) => ({
    productId: item.productId || null,
    slug: item.slug ? String(item.slug).trim() : "",
    name: item.name ? String(item.name) : "",
    variantLabel: item.variantLabel ? String(item.variantLabel) : "",
    quantity: Math.min(20, Math.max(1, Math.floor(Number(item.quantity) || 1))),
  }));
}
