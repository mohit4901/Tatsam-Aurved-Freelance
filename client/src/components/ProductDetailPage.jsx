import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Heart,
  Leaf,
  Minus,
  Plus,
  Truck,
} from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";
import { trackViewItem } from "../utils/analytics";
import { calculateCoinsEarned } from "../utils/coins";
import EarnCoinsBadge from "./EarnCoinsBadge";
import ProductReviewsSection from "./ProductReviewsSection";

const INDIA_POST_REGIONS = {
  11: "Delhi",
  12: "Haryana",
  13: "Haryana",
  14: "Punjab",
  15: "Punjab",
  16: "Chandigarh / Punjab",
  17: "Himachal Pradesh",
  18: "Jammu & Kashmir",
  19: "Jammu & Kashmir / Ladakh",
  20: "Uttar Pradesh",
  21: "Uttar Pradesh",
  22: "Uttar Pradesh",
  23: "Uttar Pradesh",
  24: "Uttarakhand / Uttar Pradesh",
  25: "Uttar Pradesh",
  26: "Uttarakhand / Uttar Pradesh",
  27: "Uttar Pradesh",
  28: "Uttar Pradesh",
  30: "Rajasthan",
  31: "Rajasthan",
  32: "Rajasthan",
  33: "Rajasthan",
  34: "Rajasthan",
  36: "Gujarat",
  37: "Gujarat",
  38: "Gujarat",
  39: "Gujarat / Daman & Diu",
  40: "Maharashtra / Goa",
  41: "Maharashtra",
  42: "Maharashtra",
  43: "Maharashtra",
  44: "Maharashtra",
  45: "Madhya Pradesh",
  46: "Madhya Pradesh",
  47: "Madhya Pradesh",
  48: "Madhya Pradesh",
  49: "Chhattisgarh",
  50: "Telangana",
  51: "Andhra Pradesh",
  52: "Andhra Pradesh",
  53: "Andhra Pradesh",
  56: "Karnataka",
  57: "Karnataka",
  58: "Karnataka",
  59: "Karnataka",
  60: "Tamil Nadu / Puducherry",
  61: "Tamil Nadu",
  62: "Tamil Nadu",
  63: "Tamil Nadu",
  64: "Tamil Nadu",
  67: "Kerala / Lakshadweep",
  68: "Kerala",
  69: "Kerala",
  70: "West Bengal",
  71: "West Bengal",
  72: "West Bengal",
  73: "West Bengal / Sikkim",
  74: "West Bengal / Andaman & Nicobar",
  75: "Odisha",
  76: "Odisha",
  77: "Odisha",
  78: "Assam",
  79: "North East India",
  80: "Bihar",
  81: "Bihar / Jharkhand",
  82: "Jharkhand",
  83: "Jharkhand",
  84: "Bihar",
  85: "Bihar",
};

function getRegionFromPincode(pin) {
  const prefix = Number(pin.slice(0, 2));
  if (INDIA_POST_REGIONS[prefix]) return INDIA_POST_REGIONS[prefix];
  if (prefix >= 90 && prefix <= 99) return "Army Postal Service (India)";
  return null;
}

const ACCORDION_SECTIONS = [
  { key: "benefits", label: "Benefits" },
  { key: "usageInstructions", label: "How to Use" },
  { key: "specifications", label: "Product Information" },
  { key: "fullDescription", label: "Description" },
];

export default function ProductDetailPage({ slug }) {
  const {
    products,
    navigate,
    businessConfig,
    addToCart,
    setIsCartOpen,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const productsRef = useRef(products);
  productsRef.current = products;
  const cachedProduct = products.find((p) => p.slug === slug) || null;
  const [product, setProduct] = useState(cachedProduct);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(!cachedProduct);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [openAccordion, setOpenAccordion] = useState("benefits");
  const [openFaq, setOpenFaq] = useState(0);
  const [expandedHerb, setExpandedHerb] = useState(null);

  useEffect(() => {
    // Pre-warm CheckoutPage chunk & health check so "Buy Now" opens instantly
    import("../pages/CheckoutPage").catch(() => {});
    api.getHealth().catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    let active = true;
    const preloaded = productsRef.current.find((p) => p.slug === slug) || null;
    if (preloaded) {
      setProduct(preloaded);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError("");
    setActiveImageIdx(0);
    setSelectedVariantIdx(0);
    setQty(1);
    api
      .getProductBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelated(res.related || []);
        trackViewItem(res.product);
        requestAnimationFrame(() => {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        });
      })
      .catch((err) => {
        if (!active) return;
        if (!preloaded) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, retryCount]);

  if (loading) {
    return (
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14 py-16 text-center text-sm text-[#62636c]">
        Loading remedy details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <p className="text-lg font-bold text-[#1e1f24] mb-2">Product details unavailable</p>
        <p className="text-sm text-[#62636c] mb-6">{error || "This product may no longer be active."}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="h-11 px-6 rounded-[4px] border border-[#d8d9e0] text-[#1e1f24] text-sm font-semibold"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="h-11 px-6 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const gallery = product.galleryImages?.length
    ? product.galleryImages
    : [product.primaryImage];
  const variants = product.variants?.length
    ? product.variants
    : [
        {
          label: product.sizeQuantity || "Standard",
          sku: product.sku,
          regularPrice: product.regularPrice,
          salePrice: product.salePrice,
          stock: product.stockQuantity,
          isDefault: true,
        },
      ];
  const currentVariant = variants[selectedVariantIdx] || variants[0];
  const discountPct =
    currentVariant.regularPrice > 0
      ? Math.round(
          ((currentVariant.regularPrice - currentVariant.salePrice) /
            currentVariant.regularPrice) *
            100
        )
      : product.discountPercentage;

  const productFaqs = [
    {
      q: `How should I use ${product.name}?`,
      a: product.usageInstructions || "Use as directed on the label or by a qualified Ayurvedic physician.",
    },
    {
      q: "What are the key ingredients?",
      a:
        product.ingredients?.map((i) => i.name).join(", ") ||
        "Formulated with classical Ayurvedic botanicals listed on the pack.",
    },
    {
      q: "What is the shipping and return timeline?",
      a: `Orders typically process in ${
        businessConfig?.shipping?.orderProcessingTime || "1–2 business days"
      } and deliver in ${
        businessConfig?.shipping?.estimatedDeliveryTime || "3–7 business days"
      }. Eligible issues (damaged/wrong/expired/missing items) are covered within ${
        businessConfig?.returnsAndRefunds?.returnEligibilityWindowDays || 7
      } days of delivery.`,
    },
  ];

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, "").slice(0, 6);
    setPincode(clean);

    if (!/^[1-9]\d{5}$/.test(clean)) {
      setDeliveryStatus({
        ok: false,
        text: "Please enter a valid 6-digit Indian pincode (e.g. 110001, 132103).",
      });
      return;
    }

    const est = businessConfig?.shipping?.estimatedDeliveryTime || "3–7 business days";
    const freeThreshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
    const regionFallback = getRegionFromPincode(clean);

    setDeliveryStatus({ ok: true, loading: true, text: `Checking delivery for ${clean}...` });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      const first = Array.isArray(json) ? json[0] : null;
      if (first?.Status === "Success" && first?.PostOffice?.length) {
        const po = first.PostOffice[0];
        const loc = [po.District || po.Name, po.State].filter(Boolean).join(", ");
        setDeliveryStatus({
          ok: true,
          text: `Delivery available to ${loc} (${clean}) • Est. ${est} • Free Shipping above ₹${freeThreshold}`,
        });
        return;
      }
      if (first?.Status === "Error") {
        setDeliveryStatus({
          ok: false,
          text: `Pincode ${clean} was not found in India Post records. Please double-check and try again.`,
        });
        return;
      }
    } catch {
      // Network/API fallback to official India Post 2-digit sorting region map
    } finally {
      clearTimeout(timer);
    }

    if (regionFallback) {
      setDeliveryStatus({
        ok: true,
        text: `Pan-India delivery available to ${regionFallback} (${clean}) • Est. ${est} • Free Shipping above ₹${freeThreshold}`,
      });
    } else {
      setDeliveryStatus({
        ok: true,
        text: `Pan-India delivery available to pincode ${clean} • Est. ${est} • Free Shipping above ₹${freeThreshold}`,
      });
    }
  };

  const handleAddToCart = (openDrawerAfter = false) => {
    addToCart(product, currentVariant, qty);
    if (openDrawerAfter) setIsCartOpen(true);
  };

  const wishlisted = isWishlisted(product._id || product.slug);

  return (
    <div className="bg-white pb-24">
      {/* Breadcrumb & Back */}
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14 pt-5 pb-3 flex items-center justify-between gap-4 border-b border-[#efefef]">
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1e1f24] hover:text-[#36851b]"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </button>
        <div className="text-xs text-[#62636c] hidden sm:flex items-center gap-1.5">
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                navigate("/");
              }
            }}
            className="hover:text-[#1e1f24]"
          >
            Home
          </a>
          <span>/</span>
          <a
            href={`/categories/${product.categorySlug}`}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                navigate(`/categories/${product.categorySlug}`);
              }
            }}
            className="hover:text-[#1e1f24]"
          >
            {product.categoryName}
          </a>
          <span>/</span>
          <span className="text-[#1e1f24] font-medium truncate max-w-[260px]">
            {product.name}
          </span>
        </div>
      </div>

      {/* Main 2-Column Product Hero */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-12 items-start">
        {/* Left Gallery */}
        <div>
          <div className="aspect-square w-full rounded-[8px] bg-[#f8faf6] border border-[#efefef] flex items-center justify-center p-6 md:p-10 overflow-hidden relative">
            {discountPct > 0 && (
              <span className="absolute left-4 top-4 z-10 rounded-[6px] bg-[#c8e1aa] text-[#15240e] text-xs md:text-sm font-bold px-2.5 py-1 tracking-[0.2px] uppercase shadow-xs">
                {Math.round(discountPct)}% OFF
              </span>
            )}
            <img
              key={`${product.slug}-${activeImageIdx}`}
              src={optimizeImageUrl(gallery[activeImageIdx] || product.primaryImage, { width: 1000 })}
              alt={product.name}
              decoding="async"
              className="animate-spotlight-in max-h-full max-w-full object-contain mix-blend-multiply"
            />
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className="absolute right-4 top-4 w-10 h-10 rounded-full bg-white border border-[#d8d9e0] flex items-center justify-center shadow-sm hover:border-[#75ba4b]"
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlisted ? "fill-[#ef4444] text-[#ef4444]" : "text-[#1e1f24]"
                }`}
              />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {gallery.map((imgUrl, idx) => {
              const isSelected = idx === activeImageIdx;
              return (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-[6px] bg-[#f8faf6] p-1.5 overflow-hidden border-2 transition-all ${
                    isSelected
                      ? "border-[#1e1f24]"
                      : "border-[#e7e8ec] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={optimizeImageUrl(imgUrl, { width: 240 })}
                    alt={`${product.name} view ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Info Column */}
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-block px-2.5 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold uppercase tracking-wider">
              {product.categoryName} • SKU: {currentVariant.sku || product.sku}
            </span>
            {product.isCombo && (
              <span className="inline-block px-2.5 py-1 rounded bg-[#ffd816] text-[#1e1f24] text-xs font-bold uppercase tracking-wider">
                {product.comboHighlight || "Value Combo Pack"}
              </span>
            )}
          </div>

          <h1 className="text-[24px] leading-[30px] md:text-[32px] md:leading-[40px] font-bold tracking-[-0.4px] text-[#1e1f24]">
            {product.name}
          </h1>

          <p className="mt-2 text-sm md:text-base text-[#515151]">
            {product.shortDescription}
          </p>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold text-[#1e1f24]">
              ₹{currentVariant.salePrice}
            </span>
            <span className="text-base line-through text-[#80828d]">
              ₹{currentVariant.regularPrice}
            </span>
            {discountPct > 0 && (
              <span className="text-sm font-semibold text-[#36851b]">
                {discountPct}% Off
              </span>
            )}
          </div>

          <div className="mt-3">
            <EarnCoinsBadge
              amount={currentVariant.salePrice}
              size="md"
              suffix={`(Worth ₹${calculateCoinsEarned(currentVariant.salePrice) / 10} off next order)`}
            />
          </div>

          {/* Badges */}
          {product.badges?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#eff0f3] text-xs md:text-sm font-medium text-[#1e1f24]"
                >
                  <Check className="w-3.5 h-3.5 text-[#36851b] stroke-[2.4]" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          )}

          {/* Included Items in Combo */}
          {product.isCombo && Array.isArray(product.comboItems) && product.comboItems.length > 0 && (
            <div className="mt-5 p-4 rounded-[8px] bg-[#f4fbe9] border border-[#75ba4b]/45">
              <p className="text-xs font-bold uppercase tracking-wider text-[#36851b] mb-2.5">
                Included in This Combo ({product.comboItems.length} Products)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.comboItems.map((item, idx) => (
                  <button
                    key={`${item.slug}-${idx}`}
                    type="button"
                    onClick={() => item.slug && navigate(`/products/${item.slug}`)}
                    className="flex items-center gap-2.5 p-2 rounded-[6px] bg-white border border-[#e7e8ec] hover:border-[#75ba4b] text-left transition-colors"
                  >
                    {item.primaryImage && (
                      <img
                        src={optimizeImageUrl(item.primaryImage, { width: 140 })}
                        alt={item.name}
                        className="w-10 h-10 object-contain rounded bg-[#f8faf6] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1e1f24] line-clamp-1">
                        {item.name}
                      </p>
                      {item.sizeQuantity && (
                        <p className="text-[11px] text-[#62636c]">{item.sizeQuantity}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Variants */}
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-2.5">
              Select Pack / Size
            </p>
            <div className="flex flex-wrap gap-3">
              {variants.map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`relative min-w-[110px] px-4 py-3 rounded-[6px] text-center border transition-all ${
                      isSelected
                        ? "bg-[#1e1f24] text-white border-[#1e1f24]"
                        : "bg-white text-[#1e1f24] border-[#d8d9e0] hover:border-[#1e1f24]"
                    }`}
                  >
                    {variant.isDefault && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-[3px] bg-[#36851b] text-white text-[10px] font-semibold whitespace-nowrap">
                        Popular
                      </span>
                    )}
                    <p className="text-xs font-bold">{variant.label}</p>
                    <p className={`mt-1 text-xs ${isSelected ? "text-white/80" : "text-[#62636c]"}`}>
                      ₹{variant.salePrice}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="h-12 w-32 border border-[#d8d9e0] rounded-[4px] flex items-center justify-between px-3 text-base font-semibold text-[#1e1f24]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stockQuantity <= 0}
              onClick={() => handleAddToCart(true)}
              className="flex-1 min-w-[140px] h-12 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {product.stockQuantity <= 0 ? "Out of Stock" : "Add to Cart"}
            </button>

            <button
              type="button"
              disabled={product.stockQuantity <= 0}
              onClick={() => {
                handleAddToCart(false);
                navigate("/checkout");
              }}
              className="flex-1 min-w-[140px] h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>

          {/* Pincode Delivery Checker */}
          <div className="mt-7">
            <p className="text-sm font-bold text-[#1e1f24] mb-2">
              Check Delivery Availability
            </p>
            <form
              onSubmit={handleCheckPincode}
              className="flex items-center border border-[#d8d9e0] rounded-[4px] overflow-hidden focus-within:border-[#1e1f24]"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter 6-digit pincode (e.g. 110001)"
                className="flex-1 h-11 px-4 text-sm text-[#1e1f24] outline-none"
              />
              <button
                type="submit"
                disabled={Boolean(deliveryStatus?.loading)}
                className="h-11 px-5 text-sm font-semibold text-[#1e1f24] hover:bg-[#f5f5f5] disabled:opacity-60"
              >
                {deliveryStatus?.loading ? "Checking..." : "Check"}
              </button>
            </form>
            {deliveryStatus && (
              <div
                className={`mt-2 flex items-start gap-2 text-xs font-medium ${
                  typeof deliveryStatus === "object" && deliveryStatus.ok === false
                    ? "text-[#dc2626]"
                    : "text-[#36851b]"
                }`}
              >
                <Truck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {typeof deliveryStatus === "object" ? deliveryStatus.text : deliveryStatus}
                </span>
              </div>
            )}
          </div>

          {/* Accordions */}
          <div className="mt-7 border-t border-[#efefef] divide-y divide-[#efefef]">
            {ACCORDION_SECTIONS.map(({ key, label }) => {
              const isOpen = openAccordion === key;
              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : key)}
                    className="w-full py-4 flex items-center justify-between text-left text-sm md:text-base font-medium text-[#1e1f24] hover:text-[#36851b]"
                  >
                    <span>{label}</span>
                    <span className="text-[#36851b]">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100 pb-4" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden text-sm leading-6 text-[#515151]">
                      {key === "benefits" && (
                        <ul className="list-disc pl-5 space-y-1.5">
                          {(product.benefits || []).map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {key === "usageInstructions" && <p>{product.usageInstructions}</p>}
                      {key === "fullDescription" && <p>{product.fullDescription}</p>}
                      {key === "specifications" && (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {(product.specifications || []).map((sp) => (
                            <div
                              key={sp.key}
                              className="bg-[#f9f9fb] border border-[#efefef] rounded p-2.5"
                            >
                              <dt className="text-[11px] uppercase tracking-wider text-[#62636c]">
                                {sp.key}
                              </dt>
                              <dd className="text-xs font-semibold text-[#1e1f24] mt-0.5">
                                {sp.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ingredients Grid */}
      {product.ingredients?.length > 0 && (
        <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8 md:py-12">
          <h2 className="text-[24px] leading-[30px] md:text-[36px] md:leading-[44px] font-bold tracking-[-0.4px] text-[#1e1f24] mb-6">
            Key Ayurvedic Ingredients
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {product.ingredients.map((herb) => {
              const isExpanded = expandedHerb === herb.name;
              return (
                <div
                  key={herb.name}
                  className="flex flex-col rounded-[8px] border border-[#e7e8ec] bg-white overflow-hidden"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#f2f9eb] flex flex-col items-center justify-center p-4 text-center">
                    <div className="w-14 h-14 rounded-full bg-white shadow-sm flex items-center justify-center text-[#36851b] mb-2">
                      <Leaf className="w-7 h-7" />
                    </div>
                    <span className="text-xs font-semibold text-[#2f661b] uppercase tracking-wider">
                      {herb.role}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedHerb(isExpanded ? null : herb.name)}
                      aria-label={`Toggle ${herb.name} details`}
                      className="absolute right-3 bottom-3 w-8 h-8 rounded-[4px] bg-white shadow-sm border border-[#e7e8ec] flex items-center justify-center text-[#1e1f24]"
                    >
                      {isExpanded ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm md:text-base font-semibold text-[#1e1f24]">
                      {herb.name}
                    </p>
                    {isExpanded && (
                      <p className="animate-fade-slide mt-2 text-xs leading-5 text-[#515151]">
                        {herb.detail}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Product FAQs */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8">
        <h2 className="text-2xl md:text-3xl font-bold text-[#1e1f24] mb-5">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5 max-w-[858px]">
          {productFaqs.map((faq, idx) => (
            <div key={faq.q} className="border border-[#d8d9e0] rounded-[4px] bg-white">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left text-sm md:text-base font-medium text-[#1e1f24]"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 pt-2 border-t border-[#efefef] text-sm text-[#515151]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <ProductReviewsSection slug={product.slug} productName={product.name} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8">
          <h2 className="text-xl md:text-2xl font-bold text-[#1e1f24] mb-5">
            Related Tatsam Ayurved Remedies
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((rel) => (
              <button
                key={rel.slug}
                type="button"
                onClick={() => navigate(`/products/${rel.slug}`)}
                className="text-left bg-white border border-[#e7e8ec] rounded-[8px] p-3.5 hover:border-[#75ba4b] transition-colors flex flex-col"
              >
                <div className="h-36 w-full rounded-[6px] bg-[#f8faf6] flex items-center justify-center p-2 mb-3">
                  <img
                    src={rel.primaryImage}
                    alt={rel.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                  />
                </div>
                <span className="text-[11px] font-semibold text-[#36851b] uppercase">
                  {rel.categoryName}
                </span>
                <p className="mt-1 text-sm font-bold text-[#1e1f24] line-clamp-2">
                  {rel.name}
                </p>
                <p className="mt-auto pt-2 text-sm font-bold text-[#1e1f24]">
                  ₹{rel.salePrice}{" "}
                  <span className="text-xs font-normal line-through text-[#80828d]">
                    ₹{rel.regularPrice}
                  </span>
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#d8d9e0] shadow-[0_-6px_20px_rgba(0,0,0,0.08)] px-4 lg:px-14 py-3">
        <div className="max-w-[1358px] mx-auto flex items-center justify-between gap-4">
          <div className="hidden md:flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[4px] bg-[#f8faf6] border border-[#efefef] p-1 shrink-0">
              <img
                src={product.primaryImage}
                alt={product.name}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1e1f24] truncate">{product.name}</p>
              <p className="text-xs text-[#36851b] font-semibold">
                ₹{currentVariant.salePrice} • {currentVariant.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              disabled={product.stockQuantity <= 0}
              onClick={() => handleAddToCart(true)}
              className="flex-1 md:w-44 h-12 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              Add to Cart
            </button>
            <button
              type="button"
              disabled={product.stockQuantity <= 0}
              onClick={() => {
                handleAddToCart(false);
                navigate("/checkout");
              }}
              className="flex-1 md:w-44 h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
