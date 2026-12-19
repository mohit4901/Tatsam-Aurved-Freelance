import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";

const POPULAR_SEARCHES = [
  "Liv Pure DS",
  "Gastro Syrup",
  "Purush Ratna",
  "AllerZen",
  "LUCO-21",
];

export default function Drawers() {
  const {
    products,
    cart,
    totals,
    addToCart,
    incrementQty,
    decrementQty,
    clearCart,
    getItemQty,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    isQuizModalOpen,
    setIsQuizModalOpen,
    isLoginModalOpen,
    setIsLoginModalOpen,
    openProduct,
  } = useStore();

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 180);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (isSearchOpen || isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSearchOpen, isCartOpen]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showBreakup, setShowBreakup] = useState(false);
  const [checkoutToast, setCheckoutToast] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizSelection, setQuizSelection] = useState(null);
  const [loginPhone, setLoginPhone] = useState("");
  const [loginSent, setLoginSent] = useState(false);

  const QUIZ_OPTIONS = [
    {
      label: "Sluggish liver, detoxification & poor appetite",
      product: products[0],
      reason: "Supports healthy liver function, natural detoxification, and appetite.",
    },
    {
      label: "Acidity, gas, bloating & digestive discomfort",
      product: products[1],
      reason: "Soothes stomach discomfort, reduces bloating, and improves daily gut health.",
    },
    {
      label: "Low stamina, fatigue & men's vitality",
      product: products[2],
      reason: "Classical Ayurvedic formula for strength, stamina, and daily vigour.",
    },
    {
      label: "Skin allergies, itching, rashes or blood impurity",
      product: products[3],
      reason: "Purifies blood from within and calms recurring itching and skin rashes.",
    },
    {
      label: "Women's leucorrhea & internal hormonal balance",
      product: products[5],
      reason: "Gentle Ayurvedic care that restores balance and supports women's health.",
    },
  ];

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const upsellProducts = products.slice(0, 4);

  return (
    <>
      {/* SEARCH DRAWER (Animated slide-in from right) */}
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
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-[#62636c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products.."
                  className="w-full h-11 pl-10 pr-4 rounded-[4px] border border-[#1e1f24] text-sm text-[#1e1f24] placeholder:text-[#80828d] outline-none"
                />
              </div>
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
                <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-3">
                  {searchQuery ? `Results (${filteredProducts.length})` : "Recommended For You"}
                </p>
                {filteredProducts.length === 0 ? (
                  <p className="text-sm text-[#62636c] py-6">
                    No matching products found. Try searching &ldquo;Liv Pure&rdquo; or &ldquo;AllerZen&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {filteredProducts.slice(0, 6).map((item) => {
                      const qty = getItemQty(item.id);
                      return (
                        <div
                          key={item.id}
                          className="border border-[#efefef] rounded-[4px] p-2.5 flex flex-col justify-between bg-white"
                        >
                          <div>
                            <button
                              type="button"
                              onClick={() => openProduct(item.id)}
                              className="aspect-square w-full rounded-[4px] bg-[#f8faf6] border border-[#efefef] overflow-hidden mb-2 block"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-contain p-2 mix-blend-multiply"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => openProduct(item.id)}
                              className="text-left text-xs font-semibold text-[#1e1f24] line-clamp-2 leading-4 min-h-[32px] hover:text-[#36851b]"
                            >
                              {item.title}
                            </button>
                            <div className="mt-1.5 flex items-baseline gap-1.5 text-xs">
                              <span className="font-bold text-[#1e1f24]">₹{item.price}</span>
                              <span className="line-through text-[#80828d] text-[11px]">
                                ₹{item.mrp}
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
                            <div className="mt-2.5 w-full h-8 rounded-[4px] border border-[#d8d9e0] flex items-center justify-between px-2 text-xs font-semibold">
                              <button
                                type="button"
                                onClick={() => decrementQty(item.id)}
                                aria-label="Decrease"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span>{qty}</span>
                              <button
                                type="button"
                                onClick={() => incrementQty(item.id)}
                                aria-label="Increase"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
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

      {/* CART DRAWER (Animated slide-in from right) */}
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
            {/* Drawer Header */}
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
              /* Empty State */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-[#f2f9eb] flex items-center justify-center text-[#36851b] mb-4">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <p className="text-base font-semibold text-[#1e1f24] mb-1">
                  Your cart is empty
                </p>
                <p className="text-sm text-[#62636c] mb-6">
                  Add pure Ayurvedic remedies tailored to your health needs.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    document
                      .querySelector("#products-section")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="h-12 px-8 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90"
                >
                  Shop Now
                </button>
              </div>
            ) : (
              /* Populated State */
              <>
                {/* Delivery Estimate Banner */}
                <div className="bg-[#f2f9eb] px-5 py-2.5 text-xs font-medium text-[#2f661b] border-b border-[#ddf4d3]">
                  Products will be delivered by 21st December, 2026
                </div>

                {/* Items + Upsells */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 pb-4 border-b border-[#efefef]"
                    >
                      <div className="w-16 h-16 shrink-0 rounded-[4px] bg-[#f8faf6] border border-[#efefef] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-contain p-1.5 mix-blend-multiply"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-[#1e1f24] line-clamp-2 leading-snug">
                          {item.title}
                        </h4>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#62636c]">
                          <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5]">
                            {item.category}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5]">
                            {item.size}
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-bold text-[#1e1f24]">
                              ₹{item.price * item.qty}
                            </span>
                            <span className="text-xs line-through text-[#80828d]">
                              ₹{item.mrp * item.qty}
                            </span>
                            <span className="text-xs font-semibold text-[#36851b]">
                              {item.discount} Off
                            </span>
                          </div>
                          <div className="h-8 w-24 border border-[#d8d9e0] rounded-[4px] flex items-center justify-between px-2 text-xs font-semibold">
                            <button
                              type="button"
                              onClick={() => decrementQty(item.id)}
                              className="p-0.5"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => incrementQty(item.id)}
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

                  {/* Best Sellers Upsell */}
                  <div className="pt-2">
                    <p className="text-sm font-bold text-[#1e1f24] mb-3">
                      Best Sellers
                    </p>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                      {upsellProducts.map((up) => {
                        const qty = getItemQty(up.id);
                        return (
                          <div
                            key={up.id}
                            className="w-[155px] shrink-0 border border-[#e7e8ec] rounded-[4px] p-2.5 flex flex-col justify-between"
                          >
                            <div>
                              <div className="aspect-square rounded-[4px] bg-[#f8faf6] border border-[#efefef] mb-2 overflow-hidden">
                                <img
                                  src={up.image}
                                  alt={up.title}
                                  className="w-full h-full object-contain p-2 mix-blend-multiply"
                                />
                              </div>
                              <p className="text-[10px] text-[#62636c]">{up.category}</p>
                              <p className="text-xs font-semibold text-[#1e1f24] line-clamp-2 mt-0.5 leading-4">
                                {up.title}
                              </p>
                              <div className="mt-1 flex items-baseline gap-1 text-xs">
                                <span className="font-bold">₹{up.price}</span>
                                <span className="line-through text-[#80828d] text-[10px]">
                                  ₹{up.mrp}
                                </span>
                                <span className="text-[#36851b] text-[10px] font-semibold">
                                  {up.discount}
                                </span>
                              </div>
                            </div>
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => addToCart(up)}
                                className="mt-2 w-full h-8 rounded-[4px] border border-[#1e1f24] text-[#1e1f24] text-xs font-semibold hover:bg-[#1e1f24] hover:text-white transition-colors"
                              >
                                Add to cart
                              </button>
                            ) : (
                              <div className="mt-2 w-full h-8 rounded-[4px] border border-[#d8d9e0] flex items-center justify-between px-2 text-xs font-semibold">
                                <button
                                  type="button"
                                  onClick={() => decrementQty(up.id)}
                                  aria-label="Decrease"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span>{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => incrementQty(up.id)}
                                  aria-label="Increase"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Cart Footer */}
                <div className="border-t border-[#efefef] p-5 bg-[#fcfcfd] space-y-3">
                  <div className="px-3 py-2 rounded-[4px] bg-[#fffce9] border border-[#ffd816]/40 text-xs font-medium text-[#1e1f24]">
                    Add coupon during Checkout
                  </div>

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
                      <div className="flex justify-between font-bold text-[#1e1f24] text-sm pt-1">
                        <span>Total Amount</span>
                        <span>₹{totals.subtotal}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-bold text-[#1e1f24]">
                        ₹{totals.subtotal}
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
                      onClick={() => {
                        setCheckoutToast(true);
                        setTimeout(() => {
                          setCheckoutToast(false);
                          clearCart();
                          setIsCartOpen(false);
                        }, 2200);
                      }}
                      className="h-12 px-8 rounded-sm bg-[#ef4444] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                    >
                      Checkout
                    </button>
                  </div>

                  {checkoutToast && (
                    <p className="text-xs font-medium text-[#36851b] bg-[#f2f9eb] p-2 rounded text-center">
                      Demo Checkout Initiated — Order summary prepared!
                    </p>
                  )}

                  <div className="flex items-center justify-center gap-3 pt-1 text-[11px] font-semibold text-[#62636c]">
                    <span className="px-2 py-0.5 border border-[#e7e8ec] rounded bg-white">UPI</span>
                    <span className="px-2 py-0.5 border border-[#e7e8ec] rounded bg-white">GPay</span>
                    <span className="px-2 py-0.5 border border-[#e7e8ec] rounded bg-white">PhonePe</span>
                    <span className="px-2 py-0.5 border border-[#e7e8ec] rounded bg-white">Paytm</span>
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>

      {/* 2-MIN WELLNESS QUIZ DEMO MODAL */}
      {isQuizModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60">
          <div className="animate-modal-pop bg-white rounded-[8px] max-w-[520px] w-full p-6 md:p-8 relative shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setIsQuizModalOpen(false);
                setQuizStep(0);
              }}
              className="absolute right-4 top-4 w-8 h-8 rounded-full border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24]"
              aria-label="Close wellness quiz"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-block px-2.5 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold mb-3">
              TATSAM AYURVEDA 2-MIN WELLNESS TEST
            </span>

            {quizStep === 0 && (
              <div>
                <h3 className="text-xl font-bold text-[#1e1f24] mb-2">
                  Which health concern are you focusing on?
                </h3>
                <p className="text-sm text-[#62636c] mb-5">
                  Select one to see your recommended Tatsam Ayurveda remedy.
                </p>
                <div className="space-y-2.5">
                  {QUIZ_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setQuizSelection(opt);
                        setQuizStep(1);
                      }}
                      className="w-full text-left px-4 py-3.5 rounded-[4px] border border-[#d8d9e0] hover:border-[#75ba4b] hover:bg-[#f2f9eb] text-sm font-medium text-[#1e1f24] transition-colors flex items-center justify-between"
                    >
                      <span>{opt.label}</span>
                      <ArrowRightIcon className="w-4 h-4 text-[#75ba4b]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {quizStep === 1 && quizSelection && (
              <div>
                <h3 className="text-xl font-bold text-[#1e1f24] mb-2">
                  Recommended Ayurvedic Remedy
                </h3>
                <p className="text-sm text-[#62636c] mb-4">
                  For <strong className="text-[#1e1f24]">{quizSelection.label}</strong>, we recommend:
                </p>
                <div className="p-4 rounded-[4px] bg-[#f2f9eb] border border-[#ddf4d3] mb-5 flex items-center gap-3">
                  <img
                    src={quizSelection.product.image}
                    alt={quizSelection.product.title}
                    className="w-14 h-14 object-contain rounded bg-white p-1"
                  />
                  <div>
                    <p className="font-bold text-[#1e1f24] text-sm">
                      {quizSelection.product.title}
                    </p>
                    <p className="text-xs text-[#515151] mt-1">
                      {quizSelection.reason}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quizSelection.product);
                      setIsQuizModalOpen(false);
                      setQuizStep(0);
                      setIsCartOpen(true);
                    }}
                    className="flex-1 h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <span>Add {quizSelection.product.title.split("—")[0].trim()} |</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LOGIN DEMO MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60">
          <div className="animate-modal-pop bg-white rounded-[8px] max-w-[400px] w-full p-6 relative shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setIsLoginModalOpen(false);
                setLoginSent(false);
              }}
              className="absolute right-4 top-4 w-8 h-8 rounded-full border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24]"
              aria-label="Close login"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-bold text-[#1e1f24] mb-1">
              Log in to Tatsam Ayurveda
            </h3>
            <p className="text-sm text-[#62636c] mb-5">
              Enter your mobile number to receive an OTP.
            </p>
            {!loginSent ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (loginPhone.trim()) setLoginSent(true);
                }}
                className="space-y-4"
              >
                <input
                  type="tel"
                  required
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm outline-none focus:border-[#1e1f24]"
                />
                <button
                  type="submit"
                  className="w-full h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold"
                >
                  Send OTP
                </button>
              </form>
            ) : (
              <p className="text-sm text-[#36851b] bg-[#f2f9eb] p-4 rounded-[4px] font-medium">
                Demo mode: OTP verification would be sent to {loginPhone}.
              </p>
            )}
          </div>
        </div>
      )}

      {/* YOUTUBE VIDEO MODAL */}
      {activeVideoModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80"
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            className="bg-[#1e1f24] rounded-[8px] max-w-[820px] w-full overflow-hidden relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
              <span className="text-sm font-semibold">{activeVideoModal.title}</span>
              <button
                type="button"
                onClick={() => setActiveVideoModal(null)}
                className="text-white/80 hover:text-white"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideoModal.embedId}?autoplay=1`}
                title={activeVideoModal.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
