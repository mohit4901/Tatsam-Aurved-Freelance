import { AppError } from "../middleware/errorHandler.js";

const VALID_PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];
const VALID_SHIPMENT_STATUSES = [
  "PENDING_ASSIGNMENT",
  "ASSIGNED",
  "PICKED_UP",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "RETURNED",
];

export function sanitizeProductPayload(body = {}, { isCreate = false } = {}) {
  const clean = { ...body };
  delete clean._id;
  delete clean.createdAt;
  delete clean.updatedAt;

  if (isCreate && (!clean.name || !clean.slug || !clean.sku || !clean.primaryImage)) {
    throw new AppError("name, slug, sku, and primaryImage are required", 400);
  }
  if (clean.regularPrice !== undefined || clean.salePrice !== undefined) {
    const reg = Number(clean.regularPrice ?? 0);
    const sale = Number(clean.salePrice ?? reg);
    if (Number.isNaN(reg) || Number.isNaN(sale) || reg < 0 || sale < 0) {
      throw new AppError("Product prices must be non-negative numbers", 400);
    }
    clean.regularPrice = reg;
    clean.salePrice = sale;
    clean.discountPercentage = reg > 0 ? Math.max(0, Math.round(((reg - sale) / reg) * 100)) : 0;
  }
  if (clean.stockQuantity !== undefined) {
    clean.stockQuantity = Math.max(0, Math.floor(Number(clean.stockQuantity) || 0));
  }
  return clean;
}

export function sanitizeCategoryPayload(body = {}, { isCreate = false } = {}) {
  const allowed = {};
  for (const key of ["name", "slug", "description", "image", "displayOrder", "isActive"]) {
    if (body[key] !== undefined) allowed[key] = body[key];
  }
  if (isCreate && (!allowed.name || !allowed.slug)) {
    throw new AppError("Category name and slug are required", 400);
  }
  return allowed;
}

export function sanitizeDeliveryPartnerPayload(body = {}, { isCreate = false } = {}) {
  const allowed = {};
  for (const key of ["name", "code", "phone", "email", "vehicleType", "servicePincodes", "isActive"]) {
    if (body[key] !== undefined) allowed[key] = body[key];
  }
  if (isCreate && (!allowed.name || !allowed.code || !allowed.phone)) {
    throw new AppError("Partner name, code, and phone are required", 400);
  }
  return allowed;
}

export function validateOrderStatusPatch(body = {}) {
  const { orderStatus, paymentStatus } = body;
  if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
    throw new AppError(`Invalid paymentStatus: ${paymentStatus}`, 400);
  }
  return { orderStatus, paymentStatus };
}

export function validateShipmentPatch(body = {}) {
  const { status, trackingNumber, location, note } = body;
  if (status && !VALID_SHIPMENT_STATUSES.includes(status)) {
    throw new AppError(`Invalid shipment status: ${status}`, 400);
  }
  return { status, trackingNumber, location, note };
}
