export const AVAILABLE_COUPONS = [
  {
    code: "TATSUM5",
    discountPercent: 5,
    badge: "5% Off",
    title: "Flat 5% off",
    description: "Apply this coupon to get 5% off on every order.",
  },
];

export function normalizeCouponCode(raw = "") {
  return String(raw || "").trim().toUpperCase();
}

export function calculateCouponDiscount(code, subtotal = 0) {
  const normalized = normalizeCouponCode(code);
  const cleanSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!normalized) {
    return { valid: false, couponCode: "", couponDiscountInr: 0, discountPercent: 0 };
  }
  const match = AVAILABLE_COUPONS.find((c) => c.code === normalized);
  if (!match) {
    return {
      valid: false,
      couponCode: "",
      couponDiscountInr: 0,
      discountPercent: 0,
      error: "Invalid coupon code. Try TATSUM5 for 5% off.",
    };
  }
  const rawDiscount = Math.round((cleanSubtotal * match.discountPercent) / 100);
  const maxDiscount = Math.max(0, Math.floor(cleanSubtotal) - 1);
  return {
    valid: true,
    couponCode: match.code,
    couponDiscountInr: Math.min(rawDiscount, maxDiscount),
    discountPercent: match.discountPercent,
  };
}
