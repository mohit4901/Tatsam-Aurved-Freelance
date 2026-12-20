import { AppError } from "../middleware/errorHandler.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterInput(body = {}) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }
  if (!EMAIL_RE.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }
  if (password.length < 6 || password.length > 128) {
    throw new AppError("Password must be between 6 and 128 characters", 400);
  }
  return { name, email, phone, password };
}

export function validateLoginInput(body = {}) {
  const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }
  return { email, password };
}

export function validateAddressInput(body = {}) {
  const required = ["fullName", "phone", "line1", "city", "state", "pincode"];
  for (const field of required) {
    if (!body[field] || typeof body[field] !== "string" || !body[field].trim()) {
      throw new AppError(`Address field '${field}' is required`, 400);
    }
  }
  const pincode = body.pincode.trim();
  if (!/^\d{6}$/.test(pincode)) {
    throw new AppError("Pincode must be a valid 6-digit Indian postal code", 400);
  }
  return {
    label: typeof body.label === "string" && body.label.trim() ? body.label.trim() : "Home",
    fullName: body.fullName.trim(),
    phone: body.phone.trim(),
    line1: body.line1.trim(),
    line2: typeof body.line2 === "string" ? body.line2.trim() : "",
    city: body.city.trim(),
    state: body.state.trim(),
    pincode,
    isDefault: Boolean(body.isDefault),
  };
}
