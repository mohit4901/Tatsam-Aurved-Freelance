import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

export default function ShopPage() {
  const {
    route,
    navigate,
    categories,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const initialCat = route.search.get("category") || "all";
  const initialSearch = route.search.get("search") || "";
  const initialBest = route.search.get("bestseller") === "true";

  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [bestseller, setBestseller] = useState(initialBest);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setCategory(route.search.get("category") || "all");
    setSearch(route.search.get("search") || "");
    setBestseller(route.search.get("bestseller") === "true");
    setPage(1);
  }, [route.search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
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
        setItems(res.products || []);
        setTotal(res.total || 0);
        setPages(res.pages || 1);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, search, bestseller, sort, page]);

  return (
    <div className="bg-[#f9f9fb] min-h-[75vh] py-8 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#d8d9e0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[1.2px] text-[#36851b]">
              TATSAM AYURVED STORE
            </p>
            <h1 className="mt-1 text-2xl md:text-4xl font-bold text-[#1e1f24]">
              All Ayurvedic Remedies ({total})
            </h1>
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
              {/* Category Filter Dropdown */}
              <div className="relative min-w-0">
                <select
                  aria-label="Filter by category"
                  value={bestseller && category === "all" ? "bestseller" : category}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "bestseller") {
                      setCategory("all");
                      setBestseller(true);
                    } else {
                      setCategory(val);
                      setBestseller(false);
                    }
                    setPage(1);
                  }}
                  className="w-full sm:w-[190px] h-11 pl-3.5 pr-9 rounded-[6px] border border-[#d8d9e0] bg-white text-sm font-medium text-[#1e1f24] outline-none focus:border-[#36851b] appearance-none cursor-pointer truncate transition-colors"
                >
                  <option value="all">Category: All</option>
                  <option value="bestseller">Bestsellers</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#62636c] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Sort Dropdown */}
              <div className="relative min-w-0">
                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:w-[180px] h-11 pl-3.5 pr-9 rounded-[6px] border border-[#d8d9e0] bg-white text-sm font-medium text-[#1e1f24] outline-none focus:border-[#36851b] appearance-none cursor-pointer truncate transition-colors"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount">Highest Discount</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#62636c] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[440px] bg-white rounded-[8px] animate-pulse border border-[#e7e8ec]" />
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
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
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
                onClick={() => setPage(p)}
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
