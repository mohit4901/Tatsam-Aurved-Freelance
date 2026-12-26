const CUSTOMER_TOKEN_KEY = "tatsam_customer_token";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const inFlightGets = new Map();
const getCache = new Map();
const CACHE_TTL_MS = 30_000;

export function getCustomerToken() {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function setCustomerToken(token) {
  if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}

export function clearPublicApiCache() {
  getCache.clear();
}

async function request(path, options = {}, { withAuth = true, cachePublic = false } = {}) {
  const url = /^https?:\/\//i.test(path) ? path : `${API_BASE}${path}`;
  const method = (options.method || "GET").toUpperCase();

  if (method === "GET" && cachePublic) {
    const cached = getCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    if (inFlightGets.has(url)) {
      return inFlightGets.get(url);
    }
  }

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  const token = withAuth ? getCustomerToken() : null;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const promise = (async () => {
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    if (method === "GET" && cachePublic) {
      getCache.set(url, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    }
    return data;
  })();

  if (method === "GET" && cachePublic) {
    inFlightGets.set(url, promise);
    try {
      return await promise;
    } finally {
      inFlightGets.delete(url);
    }
  }
  return promise;
}

export const api = {
  getHealth: () => request("/api/health", {}, { withAuth: false, cachePublic: true }),
  getBusinessConfig: () => request("/api/config/business", {}, { withAuth: false, cachePublic: true }),
  getCategories: () => request("/api/categories", {}, { withAuth: false, cachePublic: true }),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    return request(`/api/products?${qs.toString()}`, {}, { withAuth: false, cachePublic: true });
  },
  suggestProducts: (q) =>
    request(`/api/products/suggest?q=${encodeURIComponent(q)}`, {}, { withAuth: false }),
  getProductBySlug: (slug) =>
    request(`/api/products/${encodeURIComponent(slug)}`, {}, { withAuth: false, cachePublic: true }),
  getProductReviews: (slug) =>
    request(`/api/products/${encodeURIComponent(slug)}/reviews`, {}, { withAuth: false }),
  submitProductReview: (slug, payload) =>
    request(`/api/products/${encodeURIComponent(slug)}/reviews`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }, { withAuth: false }),
  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }, { withAuth: false }),
  getMe: () => request("/api/auth/me"),
  updateProfile: (payload) =>
    request("/api/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  addAddress: (payload) =>
    request("/api/auth/addresses", { method: "POST", body: JSON.stringify(payload) }),
  deleteAddress: (id) =>
    request(`/api/auth/addresses/${id}`, { method: "DELETE" }),
  toggleWishlist: (productId) =>
    request(`/api/auth/wishlist/${productId}`, { method: "POST" }),

  placeCodOrder: (payload, idempotencyKey) =>
    request("/api/orders/cod", {
      method: "POST",
      headers: idempotencyKey ? { "X-Idempotency-Key": idempotencyKey } : {},
      body: JSON.stringify(payload),
    }),
  createRazorpayOrder: (payload) =>
    request("/api/orders/razorpay/create", { method: "POST", body: JSON.stringify(payload) }),
  verifyRazorpayOrder: (payload, idempotencyKey) =>
    request("/api/orders/razorpay/verify", {
      method: "POST",
      headers: idempotencyKey ? { "X-Idempotency-Key": idempotencyKey } : {},
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => request("/api/orders/my"),
};
