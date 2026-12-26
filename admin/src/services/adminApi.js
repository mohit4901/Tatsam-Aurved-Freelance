const ADMIN_TOKEN_KEY = "tatsam_admin_token";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export function resolveAssetUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request(path, options = {}, withAuth = true) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };
  const token = withAuth ? getAdminToken() : null;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const adminApi = {
  health: () => request("/api/health", {}, false),
  login: (payload) =>
    request("/api/admin/login", { method: "POST", body: JSON.stringify(payload) }, false),
  dashboard: () => request("/api/admin/dashboard"),
  getProducts: () => request("/api/admin/products"),
  createProduct: (payload) =>
    request("/api/admin/products", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteProduct: (id, hard = false) =>
    request(`/api/admin/products/${id}${hard ? "?hard=true" : ""}`, { method: "DELETE" }),
  getCategories: () => request("/api/admin/categories"),
  createCategory: (payload) =>
    request("/api/admin/categories", { method: "POST", body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCategory: (id) =>
    request(`/api/admin/categories/${id}`, { method: "DELETE" }),
  getInventory: () => request("/api/admin/inventory"),
  updateInventory: (productId, payload) =>
    request(`/api/admin/inventory/${productId}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getOrders: () => request("/api/admin/orders"),
  updateOrderStatus: (id, payload) =>
    request(`/api/admin/orders/${id}/status`, { method: "PATCH", body: JSON.stringify(payload) }),
  assignPartner: (orderId, payload) =>
    request(`/api/admin/orders/${orderId}/assign-partner`, { method: "PATCH", body: JSON.stringify(payload) }),
  getShipments: () => request("/api/admin/shipments"),
  updateShipment: (id, payload) =>
    request(`/api/admin/shipments/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  getPartners: () => request("/api/admin/delivery-partners"),
  createPartner: (payload) =>
    request("/api/admin/delivery-partners", { method: "POST", body: JSON.stringify(payload) }),
  updatePartner: (id, payload) =>
    request(`/api/admin/delivery-partners/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  togglePartner: (id) =>
    request(`/api/admin/delivery-partners/${id}/toggle`, { method: "PATCH" }),
  partnerHistory: (id) =>
    request(`/api/admin/delivery-partners/${id}/history`),
  getReviews: () => request("/api/admin/reviews"),
  toggleReview: (id, isApproved) =>
    request(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ isApproved }),
    }),
  deleteReview: (id) =>
    request(`/api/admin/reviews/${id}`, { method: "DELETE" }),
  getBackupSummary: () => request("/api/admin/backups/summary"),
  pruneOldOrders: () =>
    request("/api/admin/backups/prune-older-than-1y", { method: "POST" }),
  downloadCsv: async (path, fallbackName) => {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || `Download failed (${res.status})`);
    }
    const blob = await res.blob();
    const cd = res.headers.get("Content-Disposition") || "";
    const match = cd.match(/filename="([^"]+)"/);
    const filename = match?.[1] || fallbackName;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return filename;
  },
};
