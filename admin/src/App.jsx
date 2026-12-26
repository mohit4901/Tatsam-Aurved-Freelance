import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Download,
  FolderTree,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Truck,
  Users,
  X,
} from "lucide-react";
import {
  API_BASE,
  adminApi,
  getAdminToken,
  resolveAssetUrl,
  setAdminToken,
} from "./services/adminApi";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "combos", label: "Combos", icon: Layers },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "partners", label: "Delivery Partners", icon: Users },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "backups", label: "Backups", icon: Download },
];

function isPaymentUnpaidOrFailed(order) {
  return (
    order?.paymentStatus === "FAILED" ||
    (order?.paymentMethod === "RAZORPAY" && order?.paymentStatus !== "PAID")
  );
}

const EMPTY_PRODUCT = {
  name: "",
  slug: "",
  sku: "",
  categorySlug: "liver-care",
  shortDescription: "",
  fullDescription: "",
  regularPrice: 499,
  salePrice: 399,
  primaryImage:
    "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
  galleryImagesText:
    "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
  sizeQuantity: "500 ml",
  usageInstructions: "",
  stockQuantity: 50,
  isBestseller: false,
  isActive: true,
};

export default function App() {
  const [token, setTokenState] = useState(() => getAdminToken());
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [backendStatus, setBackendStatus] = useState(null);

  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [partners, setPartners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [backupSummary, setBackupSummary] = useState(null);
  const [backupMsg, setBackupMsg] = useState("");

  const [productModal, setProductModal] = useState(null);
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    description: "",
    displayOrder: 1,
  });
  const [editingCatId, setEditingCatId] = useState(null);
  const [partnerForm, setPartnerForm] = useState({
    name: "",
    code: "",
    phone: "",
    email: "",
    vehicleType: "Courier Van",
  });
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [partnerHistory, setPartnerHistory] = useState(null);
  const [comboForm, setComboForm] = useState({
    name: "",
    slug: "",
    sku: "",
    comboHighlight: "",
    salePrice: "",
    stockQuantity: 30,
    shortDescription: "",
    selectedSlugs: [],
  });
  const [comboSaving, setComboSaving] = useState(false);

  useEffect(() => {
    adminApi
      .health()
      .then((h) => setBackendStatus(h))
      .catch(() => setBackendStatus({ ok: false }));
  }, []);

  const loadTabData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      if (tab === "dashboard") {
        setDashboard(await adminApi.dashboard());
      } else if (tab === "products" || tab === "combos") {
        const [pRes, cRes] = await Promise.all([
          adminApi.getProducts(),
          adminApi.getCategories(),
        ]);
        setProducts(pRes.products || []);
        setCategories(cRes.categories || []);
      } else if (tab === "categories") {
        setCategories((await adminApi.getCategories()).categories || []);
      } else if (tab === "inventory") {
        setInventory((await adminApi.getInventory()).inventory || []);
      } else if (tab === "orders") {
        const [oRes, pRes] = await Promise.all([
          adminApi.getOrders(),
          adminApi.getPartners(),
        ]);
        setOrders(oRes.orders || []);
        setPartners(pRes.partners || []);
      } else if (tab === "shipping") {
        setShipments((await adminApi.getShipments()).shipments || []);
      } else if (tab === "partners") {
        setPartners((await adminApi.getPartners()).partners || []);
      } else if (tab === "reviews") {
        setReviews((await adminApi.getReviews()).reviews || []);
      } else if (tab === "backups") {
        setBackupSummary(await adminApi.getBackupSummary());
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, tab]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const res = await adminApi.login(loginForm);
      setAdminToken(res.token);
      setTokenState(res.token);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setTokenState(null);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const galleryImages = productModal.galleryImagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      ...productModal,
      galleryImages: galleryImages.length ? galleryImages : [productModal.primaryImage],
      regularPrice: Number(productModal.regularPrice),
      salePrice: Number(productModal.salePrice),
      stockQuantity: Number(productModal.stockQuantity),
      variants: productModal.variants?.length
        ? productModal.variants
        : [
            {
              label: productModal.sizeQuantity || "Standard",
              sku: productModal.sku,
              regularPrice: Number(productModal.regularPrice),
              salePrice: Number(productModal.salePrice),
              stock: Number(productModal.stockQuantity),
              isDefault: true,
            },
          ],
    };

    if (productModal._id) {
      await adminApi.updateProduct(productModal._id, payload);
    } else {
      await adminApi.createProduct(payload);
    }
    setProductModal(null);
    await loadTabData();
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#f9f9fb]">
        <div className="bg-white border border-[#e7e8ec] rounded-[8px] max-w-[430px] w-full p-6 md:p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#36851b]">
            Tatsam Ayurved • Standalone Admin
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#1e1f24]">Admin Sign In</h1>
          <p className="mt-1 text-xs text-[#62636c]">
            Connected Backend:{" "}
            <span className="font-mono text-[#1e1f24]">
              {API_BASE || "Local Dev Proxy (/api)"}
            </span>
          </p>

          {backendStatus && (
            <div
              className={`mt-3 px-3 py-2 rounded text-xs font-medium ${
                backendStatus.ok && backendStatus.dbConnected
                  ? "bg-[#f2f9eb] text-[#36851b]"
                  : "bg-[#fffce9] border border-[#ffd816] text-[#1e1f24]"
              }`}
            >
              {backendStatus.ok
                ? backendStatus.dbConnected
                  ? "Backend & MongoDB Connected"
                  : "Backend Online • MongoDB URI not configured yet"
                : "Backend Unreachable"}
            </div>
          )}

          {loginError && (
            <p className="mt-4 text-xs text-[#ef4444] bg-red-50 border border-red-200 rounded p-2.5">
              {loginError}
            </p>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <input
              type="email"
              required
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              placeholder="Admin Email"
              className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
            />
            <input
              type="password"
              required
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              placeholder="Password"
              className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
            />
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full h-11 rounded-[4px] bg-[#1e1f24] text-white text-sm font-semibold hover:opacity-90"
            >
              {loginBusy ? "Signing in..." : "Sign in to Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f9fb] py-6 px-4 lg:px-10">
      <div className="max-w-[1380px] mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#d8d9e0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#36851b]">
              Tatsam Ayurved Operations • Vercel Admin
            </p>
            <h1 className="text-2xl font-bold text-[#1e1f24]">Admin Console</h1>
            <p className="text-[11px] text-[#62636c]">
              API Endpoint: {API_BASE || "Local Dev Proxy"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[4px] bg-[#1e1f24] text-white text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </header>

        {/* 7 Admin Tabs */}
        <nav className="mt-5 flex flex-wrap gap-2">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-xs font-semibold border transition-colors ${
                tab === id
                  ? "bg-[#75ba4b] text-white border-[#75ba4b]"
                  : "bg-white text-[#1e1f24] border-[#d8d9e0] hover:border-[#75ba4b]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {error && (
          <div className="mt-4 p-3 rounded bg-red-50 border border-red-200 text-xs text-[#ef4444]">
            {error}
          </div>
        )}

        {loading && <p className="mt-6 text-sm text-[#62636c]">Loading...</p>}

        {/* 1. DASHBOARD */}
        {!loading && tab === "dashboard" && dashboard && (
          <div className="mt-6 space-y-6">
            {dashboard.recentOrders?.some(isPaymentUnpaidOrFailed) && (
              <div className="rounded-[8px] border-2 border-[#dc2626] bg-[#fef2f2] p-4 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-[#dc2626] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-extrabold text-[#b91c1c] uppercase">
                      ⚠ PAYMENT FAILED ALERT — IS ORDER KI PAYMENT NAHI HUI HAI
                    </p>
                    <p className="text-xs text-[#7f1d1d] mt-0.5">
                      Recent unpaid / failed orders:{" "}
                      <strong>
                        {dashboard.recentOrders
                          .filter(isPaymentUnpaidOrFailed)
                          .map((u) => u.orderNumber)
                          .join(", ")}
                      </strong>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="h-9 px-4 rounded-[4px] bg-[#dc2626] text-white text-xs font-bold"
                >
                  Inspect Orders
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Total Products", val: dashboard.stats.totalProducts },
                { label: "Active Products", val: dashboard.stats.activeProducts },
                { label: "Categories", val: dashboard.stats.totalCategories },
                { label: "Low Stock", val: dashboard.stats.lowStockCount },
                { label: "Total Orders", val: dashboard.stats.totalOrders },
                { label: "Revenue", val: `₹${dashboard.stats.totalRevenue}` },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#e7e8ec] rounded-[6px] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#62636c]">{kpi.label}</p>
                  <p className="mt-1 text-2xl font-bold text-[#1e1f24]">{kpi.val}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#e7e8ec] rounded-[6px] p-5">
              <h2 className="text-base font-bold text-[#1e1f24] mb-3">Recent Orders</h2>
              {dashboard.recentOrders?.length === 0 ? (
                <p className="text-xs text-[#62636c]">No orders placed yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#efefef] text-[#62636c]">
                        <th className="py-2">Order #</th>
                        <th className="py-2">Payment</th>
                        <th className="py-2">Status</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Partner</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efefef]">
                      {dashboard.recentOrders.map((o) => {
                        const paymentBlocked = isPaymentUnpaidOrFailed(o);
                        return (
                          <tr key={o._id} className={paymentBlocked ? "bg-red-50" : ""}>
                            <td className="py-2.5 font-semibold">{o.orderNumber}</td>
                            <td className="py-2.5">
                              {paymentBlocked ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ef4444] text-white font-bold text-[11px]">
                                  <AlertTriangle className="w-3 h-3" />
                                  PAYMENT FAILED / UNPAID ({o.paymentMethod})
                                </span>
                              ) : (
                                <span>
                                  {o.paymentMethod} ({o.paymentStatus})
                                </span>
                              )}
                            </td>
                            <td className="py-2.5">{o.orderStatus}</td>
                            <td className="py-2.5 font-bold">₹{o.totalAmount}</td>
                            <td className="py-2.5">{o.deliveryPartner?.name || "Unassigned"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2B. COMBOS & BUNDLE BUILDER */}
        {!loading && tab === "combos" && (() => {
          const singleProducts = products.filter((p) => !p.isCombo && p.isActive !== false);
          const comboList = products.filter((p) => p.isCombo);
          const chosenProducts = singleProducts.filter((p) =>
            comboForm.selectedSlugs.includes(p.slug)
          );
          const combinedMrp = chosenProducts.reduce(
            (sum, p) => sum + Number(p.regularPrice || p.salePrice || 0),
            0
          );
          const combinedIndivSale = chosenProducts.reduce(
            (sum, p) => sum + Number(p.salePrice || 0),
            0
          );
          const saleNum = Number(comboForm.salePrice) || 0;
          const savingsVsMrp = Math.max(0, combinedMrp - saleNum);
          const discountPct =
            combinedMrp > 0 && saleNum > 0
              ? Math.max(0, Math.round(((combinedMrp - saleNum) / combinedMrp) * 100))
              : 0;

          const toggleComboSlug = (slug) => {
            setComboForm((prev) => {
              const exists = prev.selectedSlugs.includes(slug);
              const selectedSlugs = exists
                ? prev.selectedSlugs.filter((s) => s !== slug)
                : [...prev.selectedSlugs, slug];
              return { ...prev, selectedSlugs };
            });
          };

          const handleCreateCombo = async (e) => {
            e.preventDefault();
            if (chosenProducts.length < 2) {
              setError("Select at least 2 products to build a combo.");
              return;
            }
            setComboSaving(true);
            setError("");
            try {
              const generatedSlug = (
                comboForm.slug ||
                comboForm.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")
              ).trim();
              const generatedSku = (
                comboForm.sku ||
                `TAT-CMB-${String(comboList.length + 1).padStart(2, "0")}`
              ).trim();
              const comboItems = chosenProducts.map((p) => ({
                productId: p._id || "",
                slug: p.slug,
                name: p.name,
                sizeQuantity: p.sizeQuantity || "",
                primaryImage: p.primaryImage || "",
              }));
              const highlight =
                comboForm.comboHighlight.trim() ||
                (savingsVsMrp > 0 ? `Save ₹${savingsVsMrp} • Value Combo` : "Value Combo Pack");
              const sizeSummary =
                chosenProducts.map((p) => p.sizeQuantity || p.name.split("—")[0].trim()).join(" + ");

              await adminApi.createProduct({
                name: comboForm.name.trim(),
                slug: generatedSlug,
                sku: generatedSku,
                categorySlug: "combos",
                categoryName: "Combos & Value Packs",
                shortDescription:
                  comboForm.shortDescription.trim() ||
                  `${chosenProducts.length}-Product Value Combo — ${chosenProducts
                    .map((p) => p.name.split("—")[0].trim())
                    .join(" + ")}`,
                fullDescription:
                  comboForm.shortDescription.trim() ||
                  `Curated Tatsam Ayurved value combo bundling ${chosenProducts
                    .map((p) => p.name)
                    .join(", ")}.`,
                regularPrice: combinedMrp,
                salePrice: saleNum || Math.round(combinedIndivSale * 0.85),
                stockQuantity: Number(comboForm.stockQuantity) || 25,
                sizeQuantity: sizeSummary.slice(0, 48),
                primaryImage: chosenProducts[0].primaryImage,
                galleryImages: chosenProducts.map((p) => p.primaryImage).filter(Boolean),
                badges: [
                  "Value Combo",
                  savingsVsMrp > 0 ? `Save ₹${savingsVsMrp}` : "Special Bundle",
                  `${chosenProducts.length} Items`,
                ],
                isCombo: true,
                isFeatured: true,
                isBestseller: false,
                isActive: true,
                comboHighlight: highlight,
                comboItems,
                variants: [
                  {
                    label: `${chosenProducts.length}-Product Combo`,
                    sku: generatedSku,
                    regularPrice: combinedMrp,
                    salePrice: saleNum || Math.round(combinedIndivSale * 0.85),
                    stock: Number(comboForm.stockQuantity) || 25,
                    isDefault: true,
                  },
                ],
              });

              setComboForm({
                name: "",
                slug: "",
                sku: "",
                comboHighlight: "",
                salePrice: "",
                stockQuantity: 30,
                shortDescription: "",
                selectedSlugs: [],
              });
              await loadTabData();
            } catch (err) {
              setError(err.message || "Failed to create combo");
            } finally {
              setComboSaving(false);
            }
          };

          return (
            <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6">
              {/* Active Combos Overview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1e1f24]">
                      Active Product Combos ({comboList.length})
                    </h2>
                    <p className="text-xs text-[#62636c]">
                      Highlighted automatically in the storefront top combo ticker strip &amp; combos showcase.
                    </p>
                  </div>
                </div>

                {comboList.length === 0 ? (
                  <div className="bg-white border border-[#e7e8ec] rounded-[6px] p-6 text-sm text-[#62636c]">
                    No combos configured yet. Select 2 or more products in the Combo Builder to create one.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {comboList.map((combo) => {
                      const saved = Math.max(0, (combo.regularPrice || 0) - (combo.salePrice || 0));
                      return (
                        <div
                          key={combo._id}
                          className="bg-white border border-[#e7e8ec] rounded-[6px] p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <img
                                src={resolveAssetUrl(combo.primaryImage)}
                                alt={combo.name}
                                className="w-14 h-14 object-contain rounded bg-[#f8faf6] border border-[#efefef] shrink-0"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="font-bold text-sm text-[#1e1f24]">{combo.name}</p>
                                  <span className="px-2 py-0.5 rounded bg-[#f2f9eb] text-[#36851b] text-[10px] font-bold">
                                    {combo.comboHighlight || `Save ₹${saved}`}
                                  </span>
                                </div>
                                <p className="text-xs text-[#62636c] mt-0.5">
                                  SKU: <span className="font-mono">{combo.sku}</span> • Stock:{" "}
                                  <strong>{combo.stockQuantity}</strong>
                                </p>
                                <p className="text-xs mt-1">
                                  <strong className="text-[#1e1f24] text-sm">₹{combo.salePrice}</strong>{" "}
                                  <span className="line-through text-[#80828d]">₹{combo.regularPrice}</span>{" "}
                                  <span className="text-[#36851b] font-semibold">
                                    ({combo.discountPercentage || 0}% off MRP)
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminApi.updateProduct(combo._id, { isFeatured: !combo.isFeatured });
                                  loadTabData();
                                }}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                                  combo.isFeatured
                                    ? "bg-[#fffce9] text-[#1e1f24] border border-[#ffd816]"
                                    : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {combo.isFeatured ? "Highlighted" : "Not Highlighted"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setProductModal({
                                    ...combo,
                                    galleryImagesText: (combo.galleryImages || [combo.primaryImage]).join(", "),
                                  })
                                }
                                className="px-2.5 py-1 rounded border border-[#d8d9e0] text-[#36851b] text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminApi.deleteProduct(combo._id);
                                  loadTabData();
                                }}
                                className="px-2.5 py-1 rounded border border-red-200 text-[#ef4444] text-[11px] font-semibold"
                              >
                                Archive
                              </button>
                            </div>
                          </div>

                          {/* Included Products inside this Combo */}
                          {Array.isArray(combo.comboItems) && combo.comboItems.length > 0 && (
                            <div className="pt-2 border-t border-[#efefef]">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#62636c] mb-1.5">
                                Included Products ({combo.comboItems.length}):
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {combo.comboItems.map((it, idx) => (
                                  <div
                                    key={`${it.slug}-${idx}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#f9f9fb] border border-[#e7e8ec] text-[11px] text-[#1e1f24]"
                                  >
                                    {it.primaryImage && (
                                      <img
                                        src={resolveAssetUrl(it.primaryImage)}
                                        alt={it.name}
                                        className="w-5 h-5 object-contain"
                                      />
                                    )}
                                    <span className="font-medium">{it.name.split("—")[0].trim()}</span>
                                    {it.sizeQuantity && (
                                      <span className="text-[#62636c]">({it.sizeQuantity})</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Create New Combo Builder */}
              <form
                onSubmit={handleCreateCombo}
                className="bg-white border border-[#e7e8ec] rounded-[6px] p-5 space-y-4 h-fit"
              >
                <div>
                  <h3 className="text-base font-bold text-[#1e1f24]">Create New Product Combo</h3>
                  <p className="text-xs text-[#62636c] mt-0.5">
                    Pick 2 or more products to combine into a discounted kit.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1e1f24] mb-1.5">
                    1. Select Products to Bundle ({chosenProducts.length} selected)
                  </label>
                  <div className="max-h-[260px] overflow-y-auto border border-[#d8d9e0] rounded-[4px] divide-y divide-[#efefef]">
                    {singleProducts.map((p) => {
                      const checked = comboForm.selectedSlugs.includes(p.slug);
                      return (
                        <label
                          key={p._id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 cursor-pointer text-xs ${
                            checked ? "bg-[#f2f9eb]" : "hover:bg-[#f9f9fb]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleComboSlug(p.slug)}
                              className="accent-[#36851b]"
                            />
                            <img
                              src={resolveAssetUrl(p.primaryImage)}
                              alt={p.name}
                              className="w-7 h-7 object-contain rounded shrink-0"
                            />
                            <span className="font-medium text-[#1e1f24] truncate">
                              {p.name.split("—")[0].trim()} ({p.sizeQuantity || ""})
                            </span>
                          </div>
                          <span className="text-[#62636c] shrink-0">
                            ₹{p.salePrice} <span className="text-[10px]">(MRP ₹{p.regularPrice})</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {chosenProducts.length > 0 && (
                  <div className="p-3 rounded bg-[#f2f9eb] border border-[#75ba4b]/40 text-xs space-y-1">
                    <p className="text-[#1e1f24]">
                      Combined MRP: <strong>₹{combinedMrp}</strong> • Individual Sale Total:{" "}
                      <strong>₹{combinedIndivSale}</strong>
                    </p>
                    {saleNum > 0 && (
                      <p className="text-[#36851b] font-semibold">
                        Customer Saves ₹{savingsVsMrp} off MRP ({discountPct}% discount)
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    required
                    value={comboForm.name}
                    onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
                    placeholder="Combo Name * (e.g. Liver + Gastro Detox Duo)"
                    className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    value={comboForm.salePrice}
                    onChange={(e) => setComboForm({ ...comboForm, salePrice: e.target.value })}
                    placeholder="Combo Sale Price ₹ *"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    value={comboForm.stockQuantity}
                    onChange={(e) => setComboForm({ ...comboForm, stockQuantity: e.target.value })}
                    placeholder="Stock Qty *"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.comboHighlight}
                    onChange={(e) => setComboForm({ ...comboForm, comboHighlight: e.target.value })}
                    placeholder="Highlight Tag (e.g. Save ₹299 • Complete Care)"
                    className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.slug}
                    onChange={(e) => setComboForm({ ...comboForm, slug: e.target.value })}
                    placeholder="Custom Slug (optional, auto-generated)"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.sku}
                    onChange={(e) => setComboForm({ ...comboForm, sku: e.target.value })}
                    placeholder="Custom SKU (optional, auto-generated)"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <textarea
                    rows={2}
                    value={comboForm.shortDescription}
                    onChange={(e) => setComboForm({ ...comboForm, shortDescription: e.target.value })}
                    placeholder="Combo description shown on storefront card"
                    className="sm:col-span-2 p-3 rounded border border-[#d8d9e0]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={comboSaving || chosenProducts.length < 2}
                  className="w-full h-11 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold disabled:opacity-50"
                >
                  {comboSaving ? "Creating Combo..." : "Create & Highlight Combo"}
                </button>
              </form>
            </div>
          );
        })()}

        {/* 2. PRODUCTS */}
        {!loading && tab === "products" && (
          <div className="mt-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-[#1e1f24]">Products ({products.length})</h2>
              <button
                type="button"
                onClick={() => setProductModal({ ...EMPTY_PRODUCT })}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="bg-white border border-[#e7e8ec] rounded-[6px] overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#efefef] text-[#62636c] bg-[#fcfcfd]">
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price / MRP</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efefef]">
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="p-3 flex items-center gap-2.5">
                        <img
                          src={resolveAssetUrl(p.primaryImage)}
                          alt={p.name}
                          className="w-10 h-10 object-contain rounded bg-[#f8faf6]"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-bold text-[#1e1f24]">{p.name}</p>
                            {p.isCombo && (
                              <span className="px-1.5 py-0.5 rounded bg-[#f2f9eb] border border-[#75ba4b]/40 text-[#36851b] text-[10px] font-bold uppercase">
                                Combo
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#62636c]">{p.sku}</p>
                        </div>
                      </td>
                      <td className="p-3">{p.categoryName}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong>₹{p.salePrice}</strong>
                          <span className="line-through text-[#80828d]">₹{p.regularPrice}</span>
                          {Number(p.regularPrice) > Number(p.salePrice) && (
                            <span className="px-1.5 py-0.5 rounded bg-[#c8e1aa] text-[#15240e] text-[10px] font-bold uppercase">
                              {Math.round(((Number(p.regularPrice) - Number(p.salePrice)) / Number(p.regularPrice)) * 100)}% OFF
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">{p.stockQuantity}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.updateProduct(p._id, { isActive: !p.isActive });
                              loadTabData();
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              p.isActive ? "bg-[#f2f9eb] text-[#36851b]" : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {p.isActive ? "Active" : "Inactive"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.updateProduct(p._id, { isBestseller: !p.isBestseller });
                              loadTabData();
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              p.isBestseller
                                ? "bg-[#fffce9] text-[#1e1f24] border border-[#ffd816]"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            Bestseller
                          </button>
                        </div>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            setProductModal({
                              ...p,
                              galleryImagesText: (p.galleryImages || [p.primaryImage]).join(", "),
                            })
                          }
                          className="text-[#36851b] font-semibold hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminApi.deleteProduct(p._id);
                            loadTabData();
                          }}
                          className="text-[#ef4444] font-semibold hover:underline"
                        >
                          Archive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2B. COMBOS & BUNDLE BUILDER */}
        {!loading && tab === "combos" && (() => {
          const singleProducts = products.filter((p) => !p.isCombo && p.isActive !== false);
          const comboList = products.filter((p) => p.isCombo);
          const chosenProducts = singleProducts.filter((p) =>
            comboForm.selectedSlugs.includes(p.slug)
          );
          const combinedMrp = chosenProducts.reduce(
            (sum, p) => sum + Number(p.regularPrice || p.salePrice || 0),
            0
          );
          const combinedIndivSale = chosenProducts.reduce(
            (sum, p) => sum + Number(p.salePrice || 0),
            0
          );
          const saleNum = Number(comboForm.salePrice) || 0;
          const savingsVsMrp = Math.max(0, combinedMrp - saleNum);
          const discountPct =
            combinedMrp > 0 && saleNum > 0
              ? Math.max(0, Math.round(((combinedMrp - saleNum) / combinedMrp) * 100))
              : 0;

          const toggleComboSlug = (slug) => {
            setComboForm((prev) => {
              const exists = prev.selectedSlugs.includes(slug);
              const selectedSlugs = exists
                ? prev.selectedSlugs.filter((s) => s !== slug)
                : [...prev.selectedSlugs, slug];
              return { ...prev, selectedSlugs };
            });
          };

          const handleCreateCombo = async (e) => {
            e.preventDefault();
            if (chosenProducts.length < 2) {
              setError("Select at least 2 products to build a combo.");
              return;
            }
            setComboSaving(true);
            setError("");
            try {
              const generatedSlug = (
                comboForm.slug ||
                comboForm.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")
              ).trim();
              const generatedSku = (
                comboForm.sku ||
                `TAT-CMB-${String(comboList.length + 1).padStart(2, "0")}`
              ).trim();
              const comboItems = chosenProducts.map((p) => ({
                productId: p._id || "",
                slug: p.slug,
                name: p.name,
                sizeQuantity: p.sizeQuantity || "",
                primaryImage: p.primaryImage || "",
              }));
              const highlight =
                comboForm.comboHighlight.trim() ||
                (savingsVsMrp > 0 ? `Save ₹${savingsVsMrp} • Value Combo` : "Value Combo Pack");
              const sizeSummary =
                chosenProducts.map((p) => p.sizeQuantity || p.name.split("—")[0].trim()).join(" + ");

              await adminApi.createProduct({
                name: comboForm.name.trim(),
                slug: generatedSlug,
                sku: generatedSku,
                categorySlug: "combos",
                categoryName: "Combos & Value Packs",
                shortDescription:
                  comboForm.shortDescription.trim() ||
                  `${chosenProducts.length}-Product Value Combo — ${chosenProducts
                    .map((p) => p.name.split("—")[0].trim())
                    .join(" + ")}`,
                fullDescription:
                  comboForm.shortDescription.trim() ||
                  `Curated Tatsam Ayurved value combo bundling ${chosenProducts
                    .map((p) => p.name)
                    .join(", ")}.`,
                regularPrice: combinedMrp,
                salePrice: saleNum || Math.round(combinedIndivSale * 0.85),
                stockQuantity: Number(comboForm.stockQuantity) || 25,
                sizeQuantity: sizeSummary.slice(0, 48),
                primaryImage: chosenProducts[0].primaryImage,
                galleryImages: chosenProducts.map((p) => p.primaryImage).filter(Boolean),
                badges: [
                  "Value Combo",
                  savingsVsMrp > 0 ? `Save ₹${savingsVsMrp}` : "Special Bundle",
                  `${chosenProducts.length} Items`,
                ],
                isCombo: true,
                isFeatured: true,
                isBestseller: false,
                isActive: true,
                comboHighlight: highlight,
                comboItems,
                variants: [
                  {
                    label: `${chosenProducts.length}-Product Combo`,
                    sku: generatedSku,
                    regularPrice: combinedMrp,
                    salePrice: saleNum || Math.round(combinedIndivSale * 0.85),
                    stock: Number(comboForm.stockQuantity) || 25,
                    isDefault: true,
                  },
                ],
              });

              setComboForm({
                name: "",
                slug: "",
                sku: "",
                comboHighlight: "",
                salePrice: "",
                stockQuantity: 30,
                shortDescription: "",
                selectedSlugs: [],
              });
              await loadTabData();
            } catch (err) {
              setError(err.message || "Failed to create combo");
            } finally {
              setComboSaving(false);
            }
          };

          return (
            <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6">
              {/* Active Combos Overview */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#1e1f24]">
                      Active Product Combos ({comboList.length})
                    </h2>
                    <p className="text-xs text-[#62636c]">
                      Highlighted automatically in the storefront top combo ticker strip &amp; combos showcase.
                    </p>
                  </div>
                </div>

                {comboList.length === 0 ? (
                  <div className="bg-white border border-[#e7e8ec] rounded-[6px] p-6 text-sm text-[#62636c]">
                    No combos configured yet. Select 2 or more products in the Combo Builder to create one.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {comboList.map((combo) => {
                      const saved = Math.max(0, (combo.regularPrice || 0) - (combo.salePrice || 0));
                      return (
                        <div
                          key={combo._id}
                          className="bg-white border border-[#e7e8ec] rounded-[6px] p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <img
                                src={resolveAssetUrl(combo.primaryImage)}
                                alt={combo.name}
                                className="w-14 h-14 object-contain rounded bg-[#f8faf6] border border-[#efefef] shrink-0"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="font-bold text-sm text-[#1e1f24]">{combo.name}</p>
                                  <span className="px-2 py-0.5 rounded bg-[#f2f9eb] text-[#36851b] text-[10px] font-bold">
                                    {combo.comboHighlight || `Save ₹${saved}`}
                                  </span>
                                </div>
                                <p className="text-xs text-[#62636c] mt-0.5">
                                  SKU: <span className="font-mono">{combo.sku}</span> • Stock:{" "}
                                  <strong>{combo.stockQuantity}</strong>
                                </p>
                                <p className="text-xs mt-1">
                                  <strong className="text-[#1e1f24] text-sm">₹{combo.salePrice}</strong>{" "}
                                  <span className="line-through text-[#80828d]">₹{combo.regularPrice}</span>{" "}
                                  <span className="text-[#36851b] font-semibold">
                                    ({combo.discountPercentage || 0}% off MRP)
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminApi.updateProduct(combo._id, { isFeatured: !combo.isFeatured });
                                  loadTabData();
                                }}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                                  combo.isFeatured
                                    ? "bg-[#fffce9] text-[#1e1f24] border border-[#ffd816]"
                                    : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {combo.isFeatured ? "Highlighted" : "Not Highlighted"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setProductModal({
                                    ...combo,
                                    galleryImagesText: (combo.galleryImages || [combo.primaryImage]).join(", "),
                                  })
                                }
                                className="px-2.5 py-1 rounded border border-[#d8d9e0] text-[#36851b] text-[11px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminApi.deleteProduct(combo._id);
                                  loadTabData();
                                }}
                                className="px-2.5 py-1 rounded border border-red-200 text-[#ef4444] text-[11px] font-semibold"
                              >
                                Archive
                              </button>
                            </div>
                          </div>

                          {/* Included Products inside this Combo */}
                          {Array.isArray(combo.comboItems) && combo.comboItems.length > 0 && (
                            <div className="pt-2 border-t border-[#efefef]">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#62636c] mb-1.5">
                                Included Products ({combo.comboItems.length}):
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {combo.comboItems.map((it, idx) => (
                                  <div
                                    key={`${it.slug}-${idx}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#f9f9fb] border border-[#e7e8ec] text-[11px] text-[#1e1f24]"
                                  >
                                    {it.primaryImage && (
                                      <img
                                        src={resolveAssetUrl(it.primaryImage)}
                                        alt={it.name}
                                        className="w-5 h-5 object-contain"
                                      />
                                    )}
                                    <span className="font-medium">{it.name.split("—")[0].trim()}</span>
                                    {it.sizeQuantity && (
                                      <span className="text-[#62636c]">({it.sizeQuantity})</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Create New Combo Builder */}
              <form
                onSubmit={handleCreateCombo}
                className="bg-white border border-[#e7e8ec] rounded-[6px] p-5 space-y-4 h-fit"
              >
                <div>
                  <h3 className="text-base font-bold text-[#1e1f24]">Create New Product Combo</h3>
                  <p className="text-xs text-[#62636c] mt-0.5">
                    Pick 2 or more products to combine into a discounted kit.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1e1f24] mb-1.5">
                    1. Select Products to Bundle ({chosenProducts.length} selected)
                  </label>
                  <div className="max-h-[260px] overflow-y-auto border border-[#d8d9e0] rounded-[4px] divide-y divide-[#efefef]">
                    {singleProducts.map((p) => {
                      const checked = comboForm.selectedSlugs.includes(p.slug);
                      return (
                        <label
                          key={p._id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 cursor-pointer text-xs ${
                            checked ? "bg-[#f2f9eb]" : "hover:bg-[#f9f9fb]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleComboSlug(p.slug)}
                              className="accent-[#36851b]"
                            />
                            <img
                              src={resolveAssetUrl(p.primaryImage)}
                              alt={p.name}
                              className="w-7 h-7 object-contain rounded shrink-0"
                            />
                            <span className="font-medium text-[#1e1f24] truncate">
                              {p.name.split("—")[0].trim()} ({p.sizeQuantity || ""})
                            </span>
                          </div>
                          <span className="text-[#62636c] shrink-0">
                            ₹{p.salePrice} <span className="text-[10px]">(MRP ₹{p.regularPrice})</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {chosenProducts.length > 0 && (
                  <div className="p-3 rounded bg-[#f2f9eb] border border-[#75ba4b]/40 text-xs space-y-1">
                    <p className="text-[#1e1f24]">
                      Combined MRP: <strong>₹{combinedMrp}</strong> • Individual Sale Total:{" "}
                      <strong>₹{combinedIndivSale}</strong>
                    </p>
                    {saleNum > 0 && (
                      <p className="text-[#36851b] font-semibold">
                        Customer Saves ₹{savingsVsMrp} off MRP ({discountPct}% discount)
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    required
                    value={comboForm.name}
                    onChange={(e) => setComboForm({ ...comboForm, name: e.target.value })}
                    placeholder="Combo Name * (e.g. Liver + Gastro Detox Duo)"
                    className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    value={comboForm.salePrice}
                    onChange={(e) => setComboForm({ ...comboForm, salePrice: e.target.value })}
                    placeholder="Combo Sale Price ₹ *"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    value={comboForm.stockQuantity}
                    onChange={(e) => setComboForm({ ...comboForm, stockQuantity: e.target.value })}
                    placeholder="Stock Qty *"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.comboHighlight}
                    onChange={(e) => setComboForm({ ...comboForm, comboHighlight: e.target.value })}
                    placeholder="Highlight Tag (e.g. Save ₹299 • Complete Care)"
                    className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.slug}
                    onChange={(e) => setComboForm({ ...comboForm, slug: e.target.value })}
                    placeholder="Custom Slug (optional, auto-generated)"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <input
                    type="text"
                    value={comboForm.sku}
                    onChange={(e) => setComboForm({ ...comboForm, sku: e.target.value })}
                    placeholder="Custom SKU (optional, auto-generated)"
                    className="h-10 px-3 rounded border border-[#d8d9e0]"
                  />
                  <textarea
                    rows={2}
                    value={comboForm.shortDescription}
                    onChange={(e) => setComboForm({ ...comboForm, shortDescription: e.target.value })}
                    placeholder="Combo description shown on storefront card"
                    className="sm:col-span-2 p-3 rounded border border-[#d8d9e0]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={comboSaving || chosenProducts.length < 2}
                  className="w-full h-11 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold disabled:opacity-50"
                >
                  {comboSaving ? "Creating Combo..." : "Create & Highlight Combo"}
                </button>
              </form>
            </div>
          );
        })()}

        {/* 3. CATEGORIES */}
        {!loading && tab === "categories" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.3fr_0.9fr] gap-6">
            <div className="bg-white border border-[#e7e8ec] rounded-[6px] p-4 space-y-2">
              {categories.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between p-3 border border-[#efefef] rounded text-xs"
                >
                  <div>
                    <p className="font-bold text-[#1e1f24]">{c.name}</p>
                    <p className="text-[#62636c]">
                      /{c.slug} • Order: {c.displayOrder}
                    </p>
                  </div>
                  <div className="space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(c._id);
                        setCatForm({
                          name: c.name,
                          slug: c.slug,
                          description: c.description,
                          displayOrder: c.displayOrder,
                        });
                      }}
                      className="text-[#36851b] font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteCategory(c._id);
                        loadTabData();
                      }}
                      className="text-[#ef4444] font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingCatId) await adminApi.updateCategory(editingCatId, catForm);
                else await adminApi.createCategory(catForm);
                setEditingCatId(null);
                setCatForm({ name: "", slug: "", description: "", displayOrder: 1 });
                loadTabData();
              }}
              className="bg-white border border-[#e7e8ec] rounded-[6px] p-5 space-y-3 h-fit"
            >
              <h3 className="text-sm font-bold text-[#1e1f24]">
                {editingCatId ? "Edit Category" : "Add Category"}
              </h3>
              <input
                type="text"
                required
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="Category Name"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <input
                type="text"
                required
                value={catForm.slug}
                onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                placeholder="Slug (e.g. liver-care)"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <input
                type="text"
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="Description"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <button
                type="submit"
                className="h-10 px-5 rounded bg-[#75ba4b] text-white text-xs font-semibold"
              >
                Save Category
              </button>
            </form>
          </div>
        )}

        {/* 4. INVENTORY */}
        {!loading && tab === "inventory" && (
          <div className="mt-6 bg-white border border-[#e7e8ec] rounded-[6px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#efefef] text-[#62636c] bg-[#fcfcfd]">
                  <th className="p-3">SKU</th>
                  <th className="p-3">Product</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Threshold</th>
                  <th className="p-3">Update Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efefef]">
                {inventory.map((inv) => {
                  const isLow = inv.stockQuantity <= inv.lowStockThreshold;
                  return (
                    <tr key={inv._id}>
                      <td className="p-3 font-mono">{inv.sku}</td>
                      <td className="p-3 font-semibold">{inv.product?.name}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            isLow ? "bg-red-50 text-[#ef4444]" : "bg-[#f2f9eb] text-[#36851b]"
                          }`}
                        >
                          {inv.stockQuantity} {isLow ? "(Low)" : ""}
                        </span>
                      </td>
                      <td className="p-3">{inv.lowStockThreshold}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.updateInventory(inv.product._id, {
                                stockQuantity: Math.max(0, inv.stockQuantity - 5),
                                note: "-5 Quick Adjust",
                              });
                              loadTabData();
                            }}
                            className="px-2 py-1 border rounded"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminApi.updateInventory(inv.product._id, {
                                stockQuantity: inv.stockQuantity + 10,
                                note: "+10 Restock",
                              });
                              loadTabData();
                            }}
                            className="px-2 py-1 bg-[#75ba4b] text-white rounded"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. ORDERS */}
        {!loading && tab === "orders" && (
          <div className="mt-6 space-y-4">
            {orders.some(isPaymentUnpaidOrFailed) && (
              <div className="rounded-[8px] border-2 border-[#dc2626] bg-[#fef2f2] p-4 flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-[#dc2626] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm md:text-base font-extrabold text-[#b91c1c] uppercase tracking-wide">
                    ⚠ PAYMENT FAILED / PAYMENT NAHI HUI HAI — DO NOT SHIP
                  </p>
                  <p className="mt-1 text-xs md:text-sm font-medium text-[#7f1d1d]">
                    Highlighted red orders ki payment abhi tak complete nahi hui hai:{" "}
                    <strong>
                      {orders
                        .filter(isPaymentUnpaidOrFailed)
                        .map((u) => u.orderNumber)
                        .join(", ")}
                    </strong>
                    . Jab tak payment PAID confirm na ho, parcel dispatch na karein.
                  </p>
                </div>
              </div>
            )}

            {orders.length === 0 ? (
              <p className="text-sm text-[#62636c]">No orders yet.</p>
            ) : (
              orders.map((o) => {
                const paymentBlocked = isPaymentUnpaidOrFailed(o);
                return (
                  <div
                    key={o._id}
                    className={`rounded-[6px] p-4 space-y-3 text-xs ${
                      paymentBlocked
                        ? "bg-[#fff5f5] border-2 border-[#dc2626]"
                        : "bg-white border border-[#e7e8ec]"
                    }`}
                  >
                    {paymentBlocked && (
                      <div className="rounded-[4px] bg-[#dc2626] text-white px-3 py-2 flex items-center gap-2 font-bold text-xs md:text-sm">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          PAYMENT {o.paymentStatus}: IS ORDER KI PAYMENT NAHI HUI HAI — DISPATCH BLOCKED
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-sm text-[#1e1f24]">
                          {o.orderNumber} — ₹{o.totalAmount}
                        </p>
                        <p className="text-[#62636c] mt-0.5">
                          {o.shippingAddress?.fullName} • {o.shippingAddress?.phone} ({o.shippingAddress?.pincode}) •{" "}
                          <strong className={paymentBlocked ? "text-[#dc2626]" : "text-[#36851b]"}>
                            {o.paymentMethod} ({o.paymentStatus})
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={o.orderStatus}
                          onChange={async (e) => {
                            setError("");
                            try {
                              await adminApi.updateOrderStatus(o._id, {
                                orderStatus: e.target.value,
                              });
                              loadTabData();
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className="h-9 px-2.5 rounded border border-[#d8d9e0] bg-white"
                        >
                          {[
                            "PLACED",
                            "CONFIRMED",
                            "PACKED",
                            "SHIPPED",
                            "OUT_FOR_DELIVERY",
                            "DELIVERED",
                            "CANCELLED",
                          ].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <select
                          disabled={paymentBlocked}
                          value={o.deliveryPartner?._id || ""}
                          onChange={async (e) => {
                            if (!e.target.value) return;
                            setError("");
                            try {
                              await adminApi.assignPartner(o._id, {
                                deliveryPartnerId: e.target.value,
                              });
                              loadTabData();
                            } catch (err) {
                              setError(err.message);
                            }
                          }}
                          className="h-9 px-2.5 rounded border border-[#d8d9e0] bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="">
                            {paymentBlocked
                              ? "Blocked (Payment Unpaid)"
                              : "Assign Delivery Partner..."}
                          </option>
                          {partners
                            .filter((pt) => pt.isActive)
                            .map((pt) => (
                              <option key={pt._id} value={pt._id}>
                                {pt.name} ({pt.code})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 6. SHIPPING */}
        {!loading && tab === "shipping" && (
          <div className="mt-6 space-y-3">
            {shipments.length === 0 ? (
              <p className="text-sm text-[#62636c]">No shipments created yet.</p>
            ) : (
              shipments.map((s) => (
                <div
                  key={s._id}
                  className="bg-white border border-[#e7e8ec] rounded-[6px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#1e1f24]">
                      {s.orderNumber} — {s.status}
                    </p>
                    <p className="text-[#62636c]">
                      Partner: {s.deliveryPartner?.name || "Unassigned"} • Tracking:{" "}
                      {s.trackingNumber || "Not set"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={s.status}
                      onChange={async (e) => {
                        await adminApi.updateShipment(s._id, { status: e.target.value });
                        loadTabData();
                      }}
                      className="h-9 px-2.5 rounded border border-[#d8d9e0]"
                    >
                      {[
                        "PENDING_ASSIGNMENT",
                        "ASSIGNED",
                        "PICKED_UP",
                        "IN_TRANSIT",
                        "OUT_FOR_DELIVERY",
                        "DELIVERED",
                        "FAILED",
                        "RETURNED",
                      ].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        const tracking = window.prompt(
                          "Enter Tracking Number:",
                          s.trackingNumber || ""
                        );
                        if (tracking !== null) {
                          await adminApi.updateShipment(s._id, { trackingNumber: tracking });
                          loadTabData();
                        }
                      }}
                      className="h-9 px-3 rounded border border-[#d8d9e0] font-semibold"
                    >
                      Set Tracking #
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 7. DELIVERY PARTNERS */}
        {!loading && tab === "partners" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.3fr_0.9fr] gap-6">
            <div className="space-y-3">
              {partners.map((pt) => (
                <div
                  key={pt._id}
                  className="bg-white border border-[#e7e8ec] rounded-[6px] p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#1e1f24]">
                      {pt.name} ({pt.code})
                    </p>
                    <p className="text-[#62636c]">
                      {pt.phone} • {pt.vehicleType} • Assigned: {pt.totalAssigned} | Delivered:{" "}
                      {pt.totalDelivered}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPartnerId(pt._id);
                        setPartnerForm({
                          name: pt.name,
                          code: pt.code,
                          phone: pt.phone,
                          email: pt.email || "",
                          vehicleType: pt.vehicleType || "",
                        });
                      }}
                      className="px-2.5 py-1 border rounded font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.togglePartner(pt._id);
                        loadTabData();
                      }}
                      className={`px-2.5 py-1 rounded font-semibold ${
                        pt.isActive ? "bg-[#f2f9eb] text-[#36851b]" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {pt.isActive ? "Active" : "Inactive"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminApi.partnerHistory(pt._id);
                        setPartnerHistory({ partner: pt, shipments: res.shipments || [] });
                      }}
                      className="px-2.5 py-1 bg-[#1e1f24] text-white rounded font-semibold"
                    >
                      History
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingPartnerId) await adminApi.updatePartner(editingPartnerId, partnerForm);
                else await adminApi.createPartner(partnerForm);
                setEditingPartnerId(null);
                setPartnerForm({
                  name: "",
                  code: "",
                  phone: "",
                  email: "",
                  vehicleType: "Courier Van",
                });
                loadTabData();
              }}
              className="bg-white border border-[#e7e8ec] rounded-[6px] p-5 space-y-3 h-fit"
            >
              <h3 className="text-sm font-bold text-[#1e1f24]">
                {editingPartnerId ? "Edit Delivery Partner" : "Add Delivery Partner"}
              </h3>
              <input
                type="text"
                required
                value={partnerForm.name}
                onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                placeholder="Partner Name"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <input
                type="text"
                required
                value={partnerForm.code}
                onChange={(e) => setPartnerForm({ ...partnerForm, code: e.target.value })}
                placeholder="Code (e.g. TAT-DEL-03)"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <input
                type="tel"
                required
                value={partnerForm.phone}
                onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                placeholder="Phone Number"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <input
                type="text"
                value={partnerForm.vehicleType}
                onChange={(e) => setPartnerForm({ ...partnerForm, vehicleType: e.target.value })}
                placeholder="Vehicle / Courier Type"
                className="w-full h-10 px-3 rounded border border-[#d8d9e0] text-xs"
              />
              <button
                type="submit"
                className="h-10 px-5 rounded bg-[#75ba4b] text-white text-xs font-semibold"
              >
                Save Partner
              </button>
            </form>
          </div>
        )}

        {!loading && tab === "reviews" && (
          <div className="bg-white border border-[#e7e8ec] rounded-[8px] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efefef] flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1e1f24]">
                Customer Reviews ({reviews.length})
              </h2>
            </div>
            {reviews.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#62636c]">
                No customer reviews submitted yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f9f9fb] text-[#62636c] border-b border-[#efefef]">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Reviewer</th>
                      <th className="p-3">Rating</th>
                      <th className="p-3">Review</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efefef]">
                    {reviews.map((r) => (
                      <tr key={r._id}>
                        <td className="p-3 font-medium text-[#1e1f24]">{r.productSlug}</td>
                        <td className="p-3">
                          <div className="font-semibold">{r.reviewerName}</div>
                          {r.verifiedPurchase && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#f2f9eb] text-[#36851b] text-[10px] font-semibold">
                              Verified Buyer
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-[#b45309]">{r.rating} ★</td>
                        <td className="p-3 max-w-[320px]">
                          {r.title && <p className="font-semibold text-[#1e1f24]">{r.title}</p>}
                          <p className="text-[#515151] line-clamp-2">{r.comment}</p>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              r.isApproved
                                ? "bg-[#f2f9eb] text-[#36851b]"
                                : "bg-[#fef7e0] text-[#7c5200]"
                            }`}
                          >
                            {r.isApproved ? "Published" : "Pending"}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminApi.toggleReview(r._id, !r.isApproved);
                                loadTabData();
                              }}
                              className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${
                                r.isApproved
                                  ? "border-[#d8d9e0] hover:bg-[#f5f5f5]"
                                  : "border-[#75ba4b] bg-[#f2f9eb] text-[#36851b] hover:bg-[#dff1d2]"
                              }`}
                            >
                              {r.isApproved ? "Hide" : "Approve & Publish"}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminApi.deleteReview(r._id);
                                loadTabData();
                              }}
                              className="px-2.5 py-1 rounded border border-red-200 text-[#ef4444] hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {!loading && tab === "backups" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-4">
                <p className="text-[11px] font-semibold uppercase text-[#62636c]">Total Orders in DB</p>
                <p className="mt-1 text-2xl font-bold text-[#1e1f24]">{backupSummary?.totalOrders ?? 0}</p>
              </div>
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-4">
                <p className="text-[11px] font-semibold uppercase text-[#62636c]">Last 1 Year Orders</p>
                <p className="mt-1 text-2xl font-bold text-[#36851b]">{backupSummary?.recentOneYearOrders ?? 0}</p>
              </div>
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-4">
                <p className="text-[11px] font-semibold uppercase text-[#62636c]">Older Than 1 Year</p>
                <p className="mt-1 text-2xl font-bold text-[#b45309]">{backupSummary?.olderThanOneYear ?? 0}</p>
              </div>
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-4">
                <p className="text-[11px] font-semibold uppercase text-[#62636c]">MongoDB Retention</p>
                <p className="mt-1 text-lg font-bold text-[#1e1f24]">12 Months</p>
              </div>
            </div>

            {backupMsg && (
              <div className="p-3 rounded-[6px] bg-[#f2f9eb] border border-[#cde5b8] text-xs font-medium text-[#2f661b]">
                {backupMsg}
              </div>
            )}

            <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#1e1f24]">Excel / CSV Order Backups</h2>
                <p className="text-xs text-[#62636c] mt-0.5">
                  Tiny UTF-8 CSV files that open directly in Microsoft Excel &amp; Google Sheets. Only the last 1 year stays in MongoDB Atlas.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const fn = await adminApi.downloadCsv(
                        "/api/admin/backups/yearly-csv",
                        "tatsam-orders-last-1-year.csv"
                      );
                      setBackupMsg(`Downloaded ${fn} successfully.`);
                      loadTabData();
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded bg-[#75ba4b] text-white text-xs font-semibold hover:opacity-90"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Last 1 Year (Excel)</span>
                </button>
                <button
                  type="button"
                  disabled={!backupSummary?.olderThanOneYear}
                  onClick={async () => {
                    if (
                      !window.confirm(
                        `Archive ${backupSummary.olderThanOneYear} orders older than 1 year to a backup CSV and remove them from MongoDB?`
                      )
                    ) {
                      return;
                    }
                    try {
                      const res = await adminApi.pruneOldOrders();
                      setBackupMsg(res.message);
                      loadTabData();
                    } catch (err) {
                      setError(err.message);
                    }
                  }}
                  className="h-9 px-4 rounded border border-amber-300 bg-amber-50 text-[#92400e] text-xs font-semibold disabled:opacity-40"
                >
                  Archive &amp; Clean &gt;1 Year Old
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#e7e8ec] rounded-[8px] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#efefef]">
                <h3 className="text-sm font-bold text-[#1e1f24]">Monthly Order Breakdown</h3>
              </div>
              {!backupSummary?.months?.length ? (
                <p className="p-8 text-center text-sm text-[#62636c]">
                  No orders yet. Once orders arrive, each month&apos;s compact Excel (CSV) download will appear here.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f9f9fb] text-[#62636c] border-b border-[#efefef]">
                    <tr>
                      <th className="p-3">Month</th>
                      <th className="p-3">Orders</th>
                      <th className="p-3">Revenue (INR)</th>
                      <th className="p-3">Export</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efefef]">
                    {backupSummary.months.map((m) => (
                      <tr key={m.key}>
                        <td className="p-3 font-semibold text-[#1e1f24]">{m.key}</td>
                        <td className="p-3">{m.orders}</td>
                        <td className="p-3">₹{m.revenue}</td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const fn = await adminApi.downloadCsv(
                                  `/api/admin/backups/monthly-csv?year=${m.year}&month=${m.month}`,
                                  `tatsam-orders-${m.key}.csv`
                                );
                                setBackupMsg(`Saved & downloaded ${fn}`);
                              } catch (err) {
                                setError(err.message);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded border border-[#75ba4b] text-[#36851b] font-semibold hover:bg-[#f2f9eb]"
                          >
                            <Download className="w-3 h-3" />
                            <span>Excel (CSV)</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {productModal && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-[620px] w-full max-h-[90vh] overflow-y-auto p-6 relative">
            <button
              type="button"
              onClick={() => setProductModal(null)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full border flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-[#1e1f24] mb-4">
              {productModal._id ? "Edit Product" : "Add Product"}
            </h3>
            <form onSubmit={saveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                required
                value={productModal.name}
                onChange={(e) => setProductModal({ ...productModal, name: e.target.value })}
                placeholder="Product Name *"
                className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="text"
                required
                value={productModal.slug}
                onChange={(e) => setProductModal({ ...productModal, slug: e.target.value })}
                placeholder="Slug (e.g. liv-pure-ds-syrup) *"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="text"
                required
                value={productModal.sku}
                onChange={(e) => setProductModal({ ...productModal, sku: e.target.value })}
                placeholder="SKU *"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <select
                value={productModal.categorySlug}
                onChange={(e) => setProductModal({ ...productModal, categorySlug: e.target.value })}
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={productModal.sizeQuantity}
                onChange={(e) => setProductModal({ ...productModal, sizeQuantity: e.target.value })}
                placeholder="Size (e.g. 500 ml)"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="number"
                required
                value={productModal.regularPrice}
                onChange={(e) => setProductModal({ ...productModal, regularPrice: e.target.value })}
                placeholder="Regular Price (MRP)"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="number"
                required
                value={productModal.salePrice}
                onChange={(e) => setProductModal({ ...productModal, salePrice: e.target.value })}
                placeholder="Sale Price"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <div className="sm:col-span-2 flex items-center gap-2 text-xs text-[#515151] bg-[#f6f9f2] border border-[#dbe8cc] rounded px-3 py-2">
                <span>Auto Storefront Discount Badge:</span>
                {Number(productModal.regularPrice) > Number(productModal.salePrice) && Number(productModal.regularPrice) > 0 ? (
                  <span className="px-2 py-0.5 rounded bg-[#c8e1aa] text-[#15240e] font-bold uppercase">
                    {Math.round(((Number(productModal.regularPrice) - Number(productModal.salePrice)) / Number(productModal.regularPrice)) * 100)}% OFF
                  </span>
                ) : (
                  <span className="text-[#80828d] font-medium">No discount (MRP ≤ Sale Price)</span>
                )}
              </div>
              <input
                type="number"
                required
                value={productModal.stockQuantity}
                onChange={(e) => setProductModal({ ...productModal, stockQuantity: e.target.value })}
                placeholder="Stock Quantity"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="text"
                required
                value={productModal.primaryImage}
                onChange={(e) => setProductModal({ ...productModal, primaryImage: e.target.value })}
                placeholder="Primary Image Path or URL"
                className="h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <input
                type="text"
                value={productModal.galleryImagesText}
                onChange={(e) =>
                  setProductModal({ ...productModal, galleryImagesText: e.target.value })
                }
                placeholder="Gallery Image Paths (comma-separated)"
                className="sm:col-span-2 h-10 px-3 rounded border border-[#d8d9e0]"
              />
              <textarea
                rows={2}
                value={productModal.shortDescription}
                onChange={(e) =>
                  setProductModal({ ...productModal, shortDescription: e.target.value })
                }
                placeholder="Short Description"
                className="sm:col-span-2 p-3 rounded border border-[#d8d9e0]"
              />
              <textarea
                rows={3}
                value={productModal.fullDescription}
                onChange={(e) =>
                  setProductModal({ ...productModal, fullDescription: e.target.value })
                }
                placeholder="Full Description"
                className="sm:col-span-2 p-3 rounded border border-[#d8d9e0]"
              />
              <textarea
                rows={2}
                value={productModal.usageInstructions}
                onChange={(e) =>
                  setProductModal({ ...productModal, usageInstructions: e.target.value })
                }
                placeholder="Usage Instructions"
                className="sm:col-span-2 p-3 rounded border border-[#d8d9e0]"
              />
              <button
                type="submit"
                className="sm:col-span-2 h-11 rounded bg-[#75ba4b] text-white font-semibold text-sm"
              >
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Partner History Modal */}
      {partnerHistory && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-[8px] max-w-[540px] w-full p-6 relative">
            <button
              type="button"
              onClick={() => setPartnerHistory(null)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full border flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-base font-bold text-[#1e1f24] mb-3">
              Delivery History — {partnerHistory.partner.name}
            </h3>
            {partnerHistory.shipments.length === 0 ? (
              <p className="text-xs text-[#62636c]">No shipments assigned to this partner yet.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                {partnerHistory.shipments.map((sh) => (
                  <div key={sh._id} className="p-3 border rounded">
                    <p className="font-bold">
                      {sh.orderNumber} — {sh.status}
                    </p>
                    <p className="text-[#62636c]">
                      Destination: {sh.order?.shippingAddress?.city} (
                      {sh.order?.shippingAddress?.pincode})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
