import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import { trackViewItemList } from "../utils/analytics";

function CustomSelect({ label, value, options, onChange, align = "left", className = "" }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={wrapRef} className={`relative min-w-0 ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-11 px-3.5 rounded-[6px] border bg-white text-sm font-medium text-[#1e1f24] flex items-center justify-between gap-2 transition-colors ${
          open ? "border-[#36851b] ring-2 ring-[#75ba4b]/15" : "border-[#d8d9e0] hover:border-[#75ba4b]"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#62636c] transition-transform duration-200 ${
            open ? "rotate-180 text-[#36851b]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute top-full mt-1.5 ${
            align === "right" ? "right-0" : "left-0"
          } min-w-full w-[220px] max-h-[280px] overflow-y-auto bg-white border border-[#e7e8ec] rounded-[8px] shadow-[0_12px_32px_rgba(30,31,36,0.12)] py-1.5 z-40`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? "bg-[#f2f9eb] text-[#36851b] font-semibold"
                    : "text-[#1e1f24] hover:bg-[#f9f9fb]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="w-4 h-4 shrink-0 text-[#36851b]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ShopPage({ categorySlugProp = null }) {
  const {
    route,
    navigate,
    products: storeProducts,
    categories,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const initialCat = categorySlugProp || route.search.get("category") || "all";
  const initialSearch = route.search.get("search") || "";
  const initialBest = route.search.get("bestseller") === "true";

  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [bestseller, setBestseller] = useState(initialBest);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  const computeLocalMatch = (list, cat, qStr, best, sortBy, pg) => {
    let filtered = (list || []).filter((p) => p.isActive !== false);
    if (cat && cat !== "all") {
      filtered =
        cat === "combos"
          ? filtered.filter((p) => p.isCombo)
          : filtered.filter((p) => p.categorySlug === cat);
    }
    if (best) filtered = filtered.filter((p) => p.isBestseller);
    if (qStr) {
      const q = qStr.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.categoryName?.toLowerCase().includes(q)
      );
    }
    if (sortBy === "price-asc") filtered.sort((a, b) => a.salePrice - b.salePrice);
    else if (sortBy === "price-desc") filtered.sort((a, b) => b.salePrice - a.salePrice);
    else if (sortBy === "discount") filtered.sort((a, b) => b.discountPercentage - a.discountPercentage);
    return {
      slice: filtered.slice((pg - 1) * 12, pg * 12),
      totalCount: filtered.length,
      pageCount: Math.max(1, Math.ceil(filtered.length / 12)),
    };
  };

  const preloadedMatch =
    storeProducts.length > 0
      ? computeLocalMatch(storeProducts, initialCat, initialSearch, initialBest, "featured", 1)
      : null;

  const [items, setItems] = useState(preloadedMatch ? preloadedMatch.slice : []);
  const [total, setTotal] = useState(preloadedMatch ? preloadedMatch.totalCount : 0);
  const [pages, setPages] = useState(preloadedMatch ? preloadedMatch.pageCount : 1);
  const [loading, setLoading] = useState(!preloadedMatch);
  const [error, setError] = useState("");

  useEffect(() => {
    setCategory(categorySlugProp || route.search.get("category") || "all");
    setSearch(route.search.get("search") || "");
    setBestseller(route.search.get("bestseller") === "true");
    setPage(1);
  }, [categorySlugProp, route.search]);

  useEffect(() => {
    let active = true;
    const localSnapshot =
      storeProducts.length > 0
        ? computeLocalMatch(storeProducts, category, search, bestseller, sort, page)
        : null;
    if (localSnapshot) {
      setItems(localSnapshot.slice);
      setTotal(localSnapshot.totalCount);
      setPages(localSnapshot.pageCount);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError("");
    api
      .getProducts({
        category,
        search,
        bestseller: bestseller ? "true" : "",
        sort,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        const prods = res.products || [];
        setItems(prods);
        setTotal(res.total || 0);
        setPages(res.pages || 1);
        trackViewItemList(category === "all" ? "Shop All" : category, prods);
      })
      .catch((err) => {
        if (!active) return;
        if (!localSnapshot) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, search, bestseller, sort, page, storeProducts]);

  const activeCategoryObj =
    category && category !== "all"
      ? categories.find((c) => c.slug === category)
      : null;

  const isUnknownCategorySlug =
    Boolean(categorySlugProp) && categories.length > 0 && !activeCategoryObj;

  if (isUnknownCategorySlug) {
    return (
      <div className="bg-[#f9f9fb] min-h-[60vh] py-16 px-4 text-center">
        <h1 className="text-2xl font-bold text-[#1e1f24]">Category Not Found (404)</h1>
        <p className="mt-2 text-sm text-[#62636c]">
          The Ayurvedic category &ldquo;{categorySlugProp}&rdquo; could not be found.
        </p>
        <a
          href="/shop"
          onClick={(e) => {
            e.preventDefault();
            navigate("/shop");
          }}
          className="mt-5 inline-flex items-center justify-center h-10 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
        >
          View All Products
        </a>
      </div>
    );
  }

  return (
    <div className="bg-[#f9f9fb] min-h-[75vh] py-8 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto">
        {/* Crawlable Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs text-[#62636c] mb-3 flex items-center gap-1.5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
            className="hover:text-[#1e1f24]"
          >
            Home
          </a>
          <span>/</span>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate("/shop");
            }}
            className="hover:text-[#1e1f24]"
          >
            Shop
          </a>
          {activeCategoryObj && (
            <>
              <span>/</span>
              <span className="text-[#1e1f24] font-medium">{activeCategoryObj.name}</span>
            </>
          )}
        </nav>

        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#d8d9e0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[1.2px] text-[#36851b]">
              TATSAM AYURVED STORE
            </p>
            <h1 className="mt-1 text-2xl md:text-4xl font-bold text-[#1e1f24]">
              {activeCategoryObj
                ? `${activeCategoryObj.name} (${total})`
                : bestseller
                ? `Bestselling Formulations (${total})`
                : `All Ayurvedic Remedies (${total})`}
            </h1>
            {activeCategoryObj?.description && (
              <p className="mt-1.5 text-sm text-[#515151] max-w-[680px]">
                {activeCategoryObj.description}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-[230px]">
              <Search className="w-4 h-4 text-[#62636c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="w-full h-11 pl-9 pr-3 rounded-[6px] border border-[#d8d9e0] bg-white text-sm text-[#1e1f24] outline-none focus:border-[#36851b] transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full sm:w-auto">
              {/* Custom Category Filter Dropdown */}
              <CustomSelect
                label="Filter by category"
                align="left"
                className="sm:w-[195px]"
                value={bestseller && category === "all" ? "bestseller" : category}
                options={[
                  { value: "all", label: "Category: All" },
                  { value: "bestseller", label: "Bestsellers" },
                  ...categories.map((cat) => ({ value: cat.slug, label: cat.name })),
                ]}
                onChange={(val) => {
                  if (val === "bestseller") {
                    setCategory("all");
                    setBestseller(true);
                  } else {
                    setCategory(val);
                    setBestseller(false);
                  }
                  setPage(1);
                }}
              />

              {/* Custom Sort Dropdown */}
              <CustomSelect
                label="Sort products"
                align="right"
                className="sm:w-[185px]"
                value={sort}
                options={[
                  { value: "featured", label: "Sort: Featured" },
                  { value: "price-asc", label: "Price: Low to High" },
                  { value: "price-desc", label: "Price: High to Low" },
                  { value: "discount", label: "Highest Discount" },
                ]}
                onChange={(val) => {
                  setSort(val);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[310px] sm:h-[440px] bg-white rounded-[8px] animate-pulse border border-[#e7e8ec]" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 p-6 bg-white border border-red-200 rounded-[8px] text-center text-sm text-[#ef4444]">
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 p-10 bg-white border border-[#e7e8ec] rounded-[8px] text-center">
            <p className="text-base font-bold text-[#1e1f24]">No matching products found</p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSearch("");
                setBestseller(false);
              }}
              className="mt-4 h-10 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {items.map((product) => {
              const defaultVariant =
                product.variants?.find((v) => v.isDefault) || product.variants?.[0];
              return (
                <ProductCard
                  key={product.slug}
                  fluid
                  product={product}
                  qty={getProductQty(product.slug, defaultVariant?.label)}
                  wishlisted={isWishlisted(product._id || product.slug)}
                  onNavigate={navigate}
                  onAddToCart={addToCart}
                  onIncrement={incrementQty}
                  onDecrement={decrementQty}
                  onToggleWishlist={toggleWishlist}
                />
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setPage(p);
                  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                  document.documentElement.scrollTop = 0;
                  document.body.scrollTop = 0;
                }}
                className={`w-10 h-10 rounded-[4px] text-sm font-semibold border ${
                  page === p
                    ? "bg-[#1e1f24] text-white border-[#1e1f24]"
                    : "bg-white text-[#1e1f24] border-[#d8d9e0]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
