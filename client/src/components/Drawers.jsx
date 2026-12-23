import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { api, setCustomerToken } from "../services/api";

const POPULAR_SEARCHES = [
  "Liv Pure DS",
  "Gastro Syrup",
  "AllerZen",
  "Relex Forte",
  "Cardex Forte",
  "LUCO-21",
  "Purush Ratna",
  "Shilajit",
];

export default function Drawers() {
  const {
    products,
    cart,
    totals,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
    navigate,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    setUser,
    refreshUser,
  } = useStore();

  const searchInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showBreakup, setShowBreakup] = useState(false);

  // Auth modal state
  const [authTab, setAuthTab] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 180);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (isCartOpen) {
      import("../pages/CheckoutPage").catch(() => {});
      api.getHealth().catch(() => {});
    }
  }, [isCartOpen]);

  useEffect(() => {
    document.body.style.overflow = isSearchOpen || isCartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSearchOpen, isCartOpen]);

  // Live backend search suggestions
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.suggestProducts(q);
        setSuggestions(res.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const displayedProducts = searchQuery.trim()
    ? products.filter((p) => {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        );
      })
    : products.slice(0, 6);

  const upsellProducts = products.filter((p) => p.isBestseller).slice(0, 4);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError("");
    try {
      const res =
        authTab === "login"
          ? await api.login({ email: authForm.email, password: authForm.password })
          : await api.register(authForm);
      setCustomerToken(res.token);
      setUser(res.user);
      await refreshUser();
      setIsAuthModalOpen(false);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <>
      {/* SEARCH DRAWER */}
      <div
        className={`fixed inset-0 z-[70] flex justify-end transition-opacity duration-300 ${
          isSearchOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isSearchOpen}
      >
        <div
          className="fixed inset-0 bg-black/50 transition-opacity duration-300"
          onClick={() => setIsSearchOpen(false)}
        />
        <aside
          className={`relative z-10 w-full max-w-[540px] bg-white h-full flex flex-col shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isSearchOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-4 md:p-6 border-b border-[#efefef] flex items-center gap-3">
            <form
              className="flex-1 relative"
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
              }}
            >
              <Search className="w-4 h-4 text-[#62636c] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Tatsam Ayurved remedies.."
                className="w-full h-11 pl-10 pr-4 rounded-[4px] border border-[#1e1f24] text-sm text-[#1e1f24] placeholder:text-[#80828d] outline-none"
              />
            </form>
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              className="w-10 h-10 rounded-full border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24] hover:bg-[#f5f5f5]"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {/* Typeahead Suggestions */}
            {suggestions.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-2">
                  Suggestions
                </p>
                <div className="border border-[#efefef] rounded-[6px] divide-y divide-[#efefef]">
                  {suggestions.map((s) => (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => navigate(`/products/${s.slug}`)}
                      className="w-full px-3 py-2.5 flex items-center gap-3 hover:bg-[#f9f9fb] text-left"
                    >
                      <img
                        src={s.primaryImage}
                        alt={s.name}
                        className="w-9 h-9 object-contain bg-[#f8faf6] rounded p-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#1e1f24] truncate">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-[#36851b]">{s.categoryName}</p>
                      </div>
                      <span className="text-xs font-bold text-[#1e1f24]">
                        ₹{s.salePrice}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-3">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchQuery(term)}
                    className="px-3 py-1.5 rounded-full bg-[#f5f5f5] hover:bg-[#f2f9eb] border border-[#e7e8ec] text-xs font-medium text-[#1e1f24] transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c]">
                  {searchQuery ? `Matching Remedies (${displayedProducts.length})` : "Featured Remedies"}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`/shop${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ""}`)}
                  className="text-xs font-semibold text-[#36851b] hover:underline"
                >
                  View in Shop →
                </button>
              </div>
              {displayedProducts.length === 0 ? (
                <p className="text-sm text-[#62636c] py-6">
                  No matching products found. Try searching &ldquo;Liv Pure&rdquo; or &ldquo;Cardex&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {displayedProducts.slice(0, 6).map((item) => {
                    const qty = getProductQty(item.slug);
                    return (
                      <div
                        key={item.slug}
                        className="border border-[#efefef] rounded-[4px] p-2.5 flex flex-col justify-between bg-white"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => navigate(`/products/${item.slug}`)}
                            className="aspect-square w-full rounded-[4px] bg-[#f8faf6] border border-[#efefef] overflow-hidden mb-2 block"
                          >
                            <img
                              src={item.primaryImage}
                              alt={item.name}
                              className="w-full h-full object-contain p-2 mix-blend-multiply"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/products/${item.slug}`)}
                            className="text-left text-xs font-semibold text-[#1e1f24] line-clamp-2 leading-4 min-h-[32px] hover:text-[#36851b]"
                          >
                            {item.name}
                          </button>
                          <div className="mt-1.5 flex items-baseline gap-1.5 text-xs">
                            <span className="font-bold text-[#1e1f24]">₹{item.salePrice}</span>
                            <span className="line-through text-[#80828d] text-[11px]">
                              ₹{item.regularPrice}
                            </span>
                          </div>
                        </div>
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="mt-2.5 w-full h-8 rounded-[4px] bg-[#75ba4b] text-white text-xs font-semibold hover:opacity-90"
                          >
                            Add to cart
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsCartOpen(true)}
                            className="mt-2.5 w-full h-8 rounded-[4px] border border-[#75ba4b] text-[#36851b] text-xs font-semibold"
                          >
                            In Cart ({qty})
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* CART DRAWER */}
      <div
        className={`fixed inset-0 z-[70] flex justify-end transition-opacity duration-300 ${
          isCartOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isCartOpen}
      >
        <div
          className="fixed inset-0 bg-black/50 transition-opacity duration-300"
          onClick={() => setIsCartOpen(false)}
        />
        <aside
          className={`relative z-10 w-full max-w-[440px] bg-white h-full flex flex-col shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isCartOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="px-5 py-4 border-b border-[#efefef] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h3 className="text-lg font-bold text-[#1e1f24]">My Cart</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#1e1f24] text-white text-xs font-semibold">
                {totals.count}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="w-8 h-8 rounded-full border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24] hover:bg-[#f5f5f5]"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#f2f9eb] flex items-center justify-center text-[#36851b] mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-semibold text-[#1e1f24] mb-1">
                Your cart is empty
              </p>
              <p className="text-sm text-[#62636c] mb-6">
                Add authentic Tatsam Ayurved remedies to your cart.
              </p>
              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="h-12 px-8 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90"
              >
                Shop Now
              </button>
            </div>
          ) : (
            <>
              <div className="bg-[#f2f9eb] px-5 py-2.5 text-xs font-medium text-[#2f661b] border-b border-[#ddf4d3]">
                {totals.shippingCharge === 0
                  ? "Unlocked Free Shipping!"
                  : `Add ₹${totals.threshold - totals.subtotal} more for Free Shipping`}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.lineKey}
                    className="flex gap-3 pb-4 border-b border-[#efefef]"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="w-16 h-16 shrink-0 rounded-[4px] bg-[#f8faf6] border border-[#efefef] overflow-hidden"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain p-1.5 mix-blend-multiply"
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${item.slug}`)}
                        className="text-left text-sm font-semibold text-[#1e1f24] line-clamp-2 leading-snug hover:text-[#36851b]"
                      >
                        {item.name}
                      </button>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#62636c]">
                        <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5]">
                          {item.categoryName}
                        </span>
                        {item.variantLabel && (
                          <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5]">
                            {item.variantLabel}
                          </span>
                        )}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-[#1e1f24]">
                            ₹{item.price * item.quantity}
                          </span>
                          <span className="text-xs line-through text-[#80828d]">
                            ₹{item.mrp * item.quantity}
                          </span>
                        </div>
                        <div className="h-8 w-24 border border-[#d8d9e0] rounded-[4px] flex items-center justify-between px-2 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => decrementQty(item.lineKey)}
                            className="p-0.5"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => incrementQty(item.lineKey)}
                            className="p-0.5"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {upsellProducts.length > 0 && (
                  <div className="pt-2">
                    <p className="text-sm font-bold text-[#1e1f24] mb-3">
                      Bestsellers
                    </p>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                      {upsellProducts.map((up) => (
                        <div
                          key={up.slug}
                          className="w-[150px] shrink-0 border border-[#e7e8ec] rounded-[4px] p-2.5 flex flex-col justify-between"
                        >
                          <div>
                            <button
                              type="button"
                              onClick={() => navigate(`/products/${up.slug}`)}
                              className="aspect-square w-full rounded-[4px] bg-[#f8faf6] border border-[#efefef] mb-2 overflow-hidden block"
                            >
                              <img
                                src={up.primaryImage}
                                alt={up.name}
                                className="w-full h-full object-contain p-2 mix-blend-multiply"
                              />
                            </button>
                            <p className="text-xs font-semibold text-[#1e1f24] line-clamp-2 leading-4">
                              {up.name}
                            </p>
                            <p className="mt-1 text-xs font-bold">₹{up.salePrice}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(up)}
                            className="mt-2 w-full h-8 rounded-[4px] border border-[#1e1f24] text-[#1e1f24] text-xs font-semibold hover:bg-[#1e1f24] hover:text-white transition-colors"
                          >
                            Add to cart
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[#efefef] p-5 bg-[#fcfcfd] space-y-3">
                {showBreakup && (
                  <div className="space-y-1.5 text-xs text-[#62636c] pb-2 border-b border-[#efefef]">
                    <div className="flex justify-between">
                      <span>Total MRP</span>
                      <span>₹{totals.totalMrp}</span>
                    </div>
                    <div className="flex justify-between text-[#36851b]">
                      <span>Discount On MRP</span>
                      <span>-₹{totals.discount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>{totals.shippingCharge === 0 ? "FREE" : `₹${totals.shippingCharge}`}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#1e1f24] text-sm pt-1">
                      <span>Total Payable</span>
                      <span>₹{totals.totalAmount}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-[#1e1f24]">
                      ₹{totals.totalAmount}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowBreakup(!showBreakup)}
                      className="text-xs underline text-[#62636c] hover:text-[#1e1f24]"
                    >
                      {showBreakup ? "Hide Price Breakup" : "View Price Breakup"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/checkout")}
                    className="h-12 px-7 rounded-sm bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* CUSTOMER LOGIN / REGISTER MODAL */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60">
          <div className="animate-modal-pop bg-white rounded-[8px] max-w-[420px] w-full p-6 relative shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setIsAuthModalOpen(false);
                setAuthError("");
              }}
              className="absolute right-4 top-4 w-8 h-8 rounded-full border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24]"
              aria-label="Close login"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-bold text-[#1e1f24] mb-1">
              {authTab === "login" ? "Log in to Tatsam Ayurved" : "Create Customer Account"}
            </h3>
            <p className="text-sm text-[#62636c] mb-4">
              {authTab === "login"
                ? "Sign in to manage orders, addresses, and wishlist."
                : "Register to place orders and track deliveries."}
            </p>

            <div className="grid grid-cols-2 border border-[#d8d9e0] rounded-[4px] overflow-hidden mb-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setAuthError("");
                }}
                className={`py-2.5 ${authTab === "login" ? "bg-[#1e1f24] text-white" : "bg-white text-[#62636c]"}`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("register");
                  setAuthError("");
                }}
                className={`py-2.5 ${authTab === "register" ? "bg-[#1e1f24] text-white" : "bg-white text-[#62636c]"}`}
              >
                Sign up
              </button>
            </div>

            {authError && (
              <p className="mb-3 text-xs text-[#ef4444] bg-red-50 border border-red-200 rounded p-2.5">
                {authError}
              </p>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authTab === "register" && (
                <>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm outline-none focus:border-[#1e1f24]"
                  />
                  <input
                    type="tel"
                    value={authForm.phone}
                    onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                    placeholder="Phone Number (e.g. +91 98765 43210)"
                    className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm outline-none focus:border-[#1e1f24]"
                  />
                </>
              )}
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="Email Address"
                className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm outline-none focus:border-[#1e1f24]"
              />
              <input
                type="password"
                required
                minLength={6}
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="Password (min 6 chars)"
                className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm outline-none focus:border-[#1e1f24]"
              />
              <button
                type="submit"
                disabled={authBusy}
                className="w-full h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {authBusy
                  ? "Please wait..."
                  : authTab === "login"
                  ? "Log in"
                  : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
