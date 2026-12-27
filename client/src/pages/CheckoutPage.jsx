import { useEffect, useState } from "react";
import { BadgePercent, CheckCircle2, Coins, Lock, MapPin, ShieldCheck, X } from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";
import { trackBeginCheckout, trackPurchase } from "../utils/analytics";
import { calculateCoinRedemption, calculateCoinsEarned } from "../utils/coins";
import { AVAILABLE_COUPONS, calculateCouponDiscount, normalizeCouponCode } from "../utils/coupons";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const {
    cart,
    totals,
    user,
    clearCart,
    refreshUser,
    navigate,
    setIsAuthModalOpen,
  } = useStore();

  const [selectedAddressIdx, setSelectedAddressIdx] = useState(0);
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [useNewAddress, setUseNewAddress] = useState(true);
  const [razorpayConfigured, setRazorpayConfigured] = useState(true);
  const [healthChecked, setHealthChecked] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [useCoins, setUseCoins] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState({ type: "", text: "" });

  const couponResult = calculateCouponDiscount(appliedCouponCode, totals.subtotal);
  const couponDiscountInr = couponResult.valid ? couponResult.couponDiscountInr : 0;

  const userCoinsBalance = Number(user?.coinsBalance || 0);
  const { coinsRedeemed: redeemableCoins, coinDiscountInr: redeemableInr } =
    calculateCoinRedemption({
      availableCoins: userCoinsBalance,
      subtotal: Math.max(1, totals.subtotal - couponDiscountInr),
    });
  const appliedCoins = useCoins && user && redeemableCoins >= 10 ? redeemableCoins : 0;
  const appliedCoinDiscount = appliedCoins / 10;
  const finalPayable = Math.max(1, totals.totalAmount - couponDiscountInr - appliedCoinDiscount);
  const earnedCoinsPreview = calculateCoinsEarned(totals.subtotal);

  const handleApplyCoupon = (codeOverride) => {
    const codeToCheck = normalizeCouponCode(
      typeof codeOverride === "string" ? codeOverride : couponInput
    );
    if (!codeToCheck) {
      setCouponMessage({ type: "error", text: "Please enter a coupon code." });
      return;
    }
    const res = calculateCouponDiscount(codeToCheck, totals.subtotal);
    if (!res.valid) {
      setAppliedCouponCode("");
      setCouponMessage({
        type: "error",
        text: res.error || "Invalid coupon code. Try TATSUM5 for 5% off.",
      });
      return;
    }
    setCouponInput(res.couponCode);
    setAppliedCouponCode(res.couponCode);
    setCouponMessage({
      type: "success",
      text: `${res.couponCode} applied! You saved ₹${res.couponDiscountInr} (${res.discountPercent}% off).`,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCouponCode("");
    setCouponInput("");
    setCouponMessage({ type: "", text: "" });
  };
  const [checkoutKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `tat_ck_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  useEffect(() => {
    loadRazorpayScript();
    api
      .getHealth()
      .then((h) => {
        setRazorpayConfigured(Boolean(h.razorpayConfigured));
        setHealthChecked(true);
      })
      .catch(() => {
        setRazorpayConfigured(false);
        setHealthChecked(true);
      });
  }, []);

  useEffect(() => {
    if (user?.addresses?.length > 0) {
      setUseNewAddress(false);
    }
  }, [user]);

  if (confirmedOrder) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-14 text-center">
        <div className="w-16 h-16 rounded-full bg-[#f2f9eb] text-[#36851b] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-[#1e1f24]">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-[#62636c]">
          Order Number:{" "}
          <strong className="text-[#1e1f24]">{confirmedOrder.orderNumber}</strong>
        </p>
        <p className="mt-1 text-sm text-[#62636c]">
          Payment Method: <strong>{confirmedOrder.paymentMethod}</strong> •
          Status: <strong>{confirmedOrder.paymentStatus}</strong>
        </p>
        <div className="mt-6 bg-[#f9f9fb] border border-[#e7e8ec] rounded-[8px] p-5 text-left space-y-2 text-sm">
          <p className="font-bold text-[#1e1f24]">
            Total Amount: ₹{confirmedOrder.totalAmount}
          </p>
          {confirmedOrder.couponCode && confirmedOrder.couponDiscountInr > 0 && (
            <p className="text-[#36851b] font-semibold">
              Coupon Applied ({confirmedOrder.couponCode}): Saved ₹{confirmedOrder.couponDiscountInr}
            </p>
          )}
          {confirmedOrder.coinsRedeemed > 0 && (
            <p className="text-[#7c5200] font-semibold">
              Coins Redeemed: -{confirmedOrder.coinsRedeemed} coins (Saved ₹{confirmedOrder.coinDiscountInr})
            </p>
          )}
          {confirmedOrder.coinsEarned > 0 && (
            <p className="text-[#36851b] font-semibold">
              Tatsam Coins Earned: +{confirmedOrder.coinsEarned} coins (Worth ₹{confirmedOrder.coinsEarned / 10} on your next order!)
            </p>
          )}
          <p className="text-[#515151]">
            Delivering to: {confirmedOrder.shippingAddress.fullName},{" "}
            {confirmedOrder.shippingAddress.line1},{" "}
            {confirmedOrder.shippingAddress.city},{" "}
            {confirmedOrder.shippingAddress.state} -{" "}
            {confirmedOrder.shippingAddress.pincode}
          </p>
        </div>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="h-11 px-6 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
          >
            View My Orders
          </button>
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="h-11 px-6 rounded-[4px] border border-[#d8d9e0] text-[#1e1f24] text-sm font-semibold"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1e1f24]">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#62636c]">
          Add Tatsam Ayurved remedies before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="mt-6 h-11 px-6 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const activeShippingAddress =
    !useNewAddress && user?.addresses?.[selectedAddressIdx]
      ? user.addresses[selectedAddressIdx]
      : newAddress;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const itemsPayload = cart.map((i) => ({
      productId: i.productId,
      slug: i.slug,
      name: i.name,
      variantLabel: i.variantLabel,
      quantity: i.quantity,
    }));

    setSubmitting(true);
    try {
      // Save new address to profile if user entered a new one
      if (useNewAddress && newAddress.line1) {
        await api.addAddress(newAddress).catch(() => {});
        await refreshUser();
      }

      if (!razorpayConfigured) {
        throw new Error("Online payment gateway is currently unavailable. Please try again shortly.");
      }

      trackBeginCheckout(cart, totals.totalAmount);

      // Razorpay verified prepaid flow (orders are confirmed strictly after payment capture)
      const rpOrder = await api.createRazorpayOrder({
        items: itemsPayload,
        useCoins: appliedCoins > 0,
        coinsToRedeem: appliedCoins,
        couponCode: couponResult.valid ? couponResult.couponCode : "",
      });
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Failed to load Razorpay Checkout SDK");
      }

      const rzp = new window.Razorpay({
        key: rpOrder.keyId,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        name: "Tatsam Ayurved",
        description: "Ayurvedic Remedies Order (Prepaid)",
        order_id: rpOrder.razorpayOrderId,
        prefill: {
          name: activeShippingAddress.fullName || user.name,
          email: user.email,
          contact: activeShippingAddress.phone || user.phone,
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.verifyRazorpayOrder(
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items: itemsPayload,
                shippingAddress: activeShippingAddress,
              },
              response.razorpay_order_id
            );
            clearCart();
            await refreshUser().catch(() => {});
            trackPurchase(verifyRes.order);
            setConfirmedOrder(verifyRes.order);
          } catch (vErr) {
            setError(vErr.message);
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.on("payment.failed", (resp) => {
        setError(resp?.error?.description || "Payment failed or was declined. No order was placed.");
        setSubmitting(false);
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f9f9fb] min-h-[75vh] py-8 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1.25fr_0.85fr] gap-8 items-start">
        {/* Left: Customer, Address & Payment */}
        <form
          onSubmit={handlePlaceOrder}
          className="bg-white border border-[#e7e8ec] rounded-[8px] p-6 space-y-6"
        >
          <h1 className="text-2xl font-bold text-[#1e1f24]">Checkout</h1>

          {!user ? (
            <div className="p-4 rounded-[6px] bg-[#fffce9] border border-[#ffd816] flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1e1f24]">
                  Sign in required to place an order
                </p>
                <p className="text-xs text-[#62636c]">
                  Your order will be linked to your Tatsam Ayurved account for tracking.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="h-10 px-5 rounded-[4px] bg-[#1e1f24] text-white text-xs font-semibold shrink-0"
              >
                Log in / Sign up
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-[6px] bg-[#f2f9eb] text-xs font-medium text-[#2f661b]">
              Signed in as <strong>{user.name}</strong> ({user.email})
            </div>
          )}

          {/* Delivery Address */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#1e1f24] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#36851b]" />
                <span>Delivery Address</span>
              </h2>
              {user?.addresses?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseNewAddress(!useNewAddress)}
                  className="text-xs font-semibold text-[#36851b] underline"
                >
                  {useNewAddress ? "Use Saved Address" : "+ Add New Address"}
                </button>
              )}
            </div>

            {!useNewAddress && user?.addresses?.length > 0 ? (
              <div className="space-y-2.5">
                {user.addresses.map((addr, idx) => (
                  <label
                    key={addr._id || idx}
                    className={`block p-4 rounded-[6px] border cursor-pointer ${
                      selectedAddressIdx === idx
                        ? "border-[#75ba4b] bg-[#f2f9eb]/40"
                        : "border-[#d8d9e0]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedAddress"
                      checked={selectedAddressIdx === idx}
                      onChange={() => setSelectedAddressIdx(idx)}
                      className="mr-2"
                    />
                    <span className="text-sm font-bold text-[#1e1f24]">
                      {addr.fullName} ({addr.label})
                    </span>
                    <p className="text-xs text-[#515151] mt-1 ml-5">
                      {addr.line1} {addr.line2}, {addr.city}, {addr.state} - {addr.pincode} •{" "}
                      {addr.phone}
                    </p>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  placeholder="Full Name *"
                  className="h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="tel"
                  required
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  placeholder="Mobile Number *"
                  className="h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="text"
                  required
                  value={newAddress.line1}
                  onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                  placeholder="House / Flat / Street Address *"
                  className="sm:col-span-2 h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="text"
                  value={newAddress.line2}
                  onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
                  placeholder="Landmark (Optional)"
                  className="sm:col-span-2 h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="text"
                  required
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  placeholder="City *"
                  className="h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="text"
                  required
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  placeholder="State *"
                  className="h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                  placeholder="6-Digit Pincode *"
                  className="h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
                />
              </div>
            )}
          </div>

          {/* Payment Method — Online Prepaid Only */}
          <div>
            <h2 className="text-base font-bold text-[#1e1f24] mb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#36851b]" />
              <span>Online Payment Only</span>
            </h2>
            <div className="p-4 rounded-[6px] border border-[#75ba4b] bg-[#f2f9eb]/50 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1e1f24]">
                  Razorpay Secure Checkout (UPI / Cards / Netbanking / Wallets)
                </p>
                <p className="text-xs text-[#62636c] mt-0.5">
                  {razorpayConfigured
                    ? "Delivery is available exclusively on verified online payments. Tracking details are sent to your WhatsApp."
                    : "Razorpay gateway is currently initializing—please refresh in a moment."}
                </p>
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded bg-[#75ba4b] text-white text-[11px] font-bold uppercase">
                Prepaid Only
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs text-[#ef4444]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || (healthChecked && !razorpayConfigured)}
            className="w-full h-12 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm sm:text-base font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {submitting
              ? "Opening Razorpay..."
              : `Pay ₹${finalPayable} Online via Razorpay`}
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="bg-white border border-[#e7e8ec] rounded-[8px] p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#1e1f24]">Order Summary</h2>
          <div className="divide-y divide-[#efefef]">
            {cart.map((item) => (
              <div key={item.lineKey} className="py-3 flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 object-contain rounded bg-[#f8faf6] p-1"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#1e1f24] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#62636c]">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#1e1f24]">
                  ₹{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          {/* Coupons and Offers — Kapiva-style ticket UI */}
          <div className="pt-2 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1e1f24]">Coupons and Offers</h3>

            <div className="flex items-center h-11 rounded-[8px] border border-[#e3e5eb] bg-white px-3 focus-within:border-[#5f7d1c] transition-colors">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyCoupon();
                  }
                }}
                placeholder="Enter coupon code"
                aria-label="Enter coupon code"
                className="flex-1 min-w-0 bg-transparent text-sm text-[#1e1f24] placeholder:text-[#9a9ca6] outline-none uppercase"
              />
              {appliedCouponCode && normalizeCouponCode(couponInput) === appliedCouponCode ? (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="ml-2 shrink-0 text-xs font-semibold text-[#ef4444] hover:opacity-80 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  disabled={!couponInput.trim()}
                  className="ml-2 shrink-0 text-sm font-semibold text-[#5f7d1c] hover:text-[#445c11] disabled:text-[#b2b4bd] transition-colors"
                >
                  Apply
                </button>
              )}
            </div>

            {couponMessage.text && (
              <p
                className={`text-xs font-medium ${
                  couponMessage.type === "success" ? "text-[#36851b]" : "text-[#ef4444]"
                }`}
              >
                {couponMessage.text}
              </p>
            )}

            <div className="space-y-2.5">
              {AVAILABLE_COUPONS.map((offer) => {
                const isApplied = appliedCouponCode === offer.code;
                const previewSaving = Math.min(
                  Math.round((totals.subtotal * offer.discountPercent) / 100),
                  Math.max(0, Math.floor(totals.subtotal) - 1)
                );
                return (
                  <div
                    key={offer.code}
                    className={`relative flex rounded-[10px] border bg-white overflow-hidden transition-colors shadow-[0_1px_4px_rgba(0,0,0,0.03)] ${
                      isApplied ? "border-[#5f7d1c]" : "border-[#e3e5eb]"
                    }`}
                  >
                    {/* Left Vertical Green Ribbon */}
                    <div className="w-7 sm:w-8 shrink-0 bg-[#5f7d1c] text-white flex items-center justify-center relative select-none">
                      <span className="-rotate-90 whitespace-nowrap text-[10px] sm:text-[11px] font-bold tracking-[0.2px]">
                        {offer.badge}
                      </span>
                    </div>

                    {/* Ticket Body */}
                    <div className="flex-1 min-w-0 p-3 sm:p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <BadgePercent className="w-4 h-4 text-[#5f7d1c] shrink-0" />
                            <span className="text-sm font-bold text-[#1e1f24] tracking-[0.2px]">
                              {offer.code}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-medium text-[#5c5d63]">
                            {offer.title}
                          </p>
                        </div>

                        {isApplied ? (
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            className="shrink-0 text-xs font-bold text-[#36851b] bg-[#f2f9eb] border border-[#cde5b8] rounded-[6px] px-2.5 py-1 hover:bg-[#e5f3d7]"
                          >
                            Applied ✓
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon(offer.code)}
                            className="shrink-0 text-xs sm:text-sm font-bold text-[#5f7d1c] hover:text-[#445c11] px-1 py-0.5"
                          >
                            Apply
                          </button>
                        )}
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-dashed border-[#e6e7ec]">
                        <p className="text-[11px] text-[#6d6e75] leading-4">
                          {isApplied
                            ? `Saving ₹${previewSaving} on this order with ${offer.code}!`
                            : offer.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tatsam Coins Redemption Card */}
          <div className="p-3.5 rounded-[8px] bg-[#fef7e0] border border-[#f5dfa0] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#7c5200]">
                <Coins className="w-4 h-4 text-[#d99100]" />
                <span>Tatsam Coins Wallet</span>
              </div>
              <span className="text-xs font-bold text-[#1e1f24]">
                {user ? `${userCoinsBalance} coins (₹${userCoinsBalance / 10})` : "Sign in to use"}
              </span>
            </div>

            {user && redeemableCoins >= 10 ? (
              <label className="flex items-center gap-2 text-xs text-[#1e1f24] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={useCoins}
                  onChange={(e) => setUseCoins(e.target.checked)}
                  className="w-4 h-4 accent-[#36851b]"
                />
                <span>
                  Use <strong>{redeemableCoins} coins</strong> to get{" "}
                  <strong className="text-[#36851b]">₹{redeemableInr} OFF</strong> on this order
                </span>
              </label>
            ) : (
              <p className="text-[11px] text-[#7c5200]/80">
                10 coins = ₹1 discount. {user ? "Complete an order to earn coins for next time!" : "Log in to redeem coins."}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-[#efefef] space-y-2 text-sm">
            <div className="flex justify-between text-[#62636c]">
              <span>Subtotal</span>
              <span>₹{totals.subtotal}</span>
            </div>
            <div className="flex justify-between text-[#62636c]">
              <span>Shipping</span>
              <span>{totals.shippingCharge === 0 ? "FREE" : `₹${totals.shippingCharge}`}</span>
            </div>
            {couponDiscountInr > 0 && (
              <div className="flex justify-between text-[#36851b] font-semibold">
                <span>Coupon ({couponResult.couponCode} • 5% Off)</span>
                <span>-₹{couponDiscountInr}</span>
              </div>
            )}
            {appliedCoinDiscount > 0 && (
              <div className="flex justify-between text-[#36851b] font-semibold">
                <span>Coins Discount ({appliedCoins} coins)</span>
                <span>-₹{appliedCoinDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#1e1f24] pt-2 border-t border-[#efefef]">
              <span>Total Payable</span>
              <span>₹{finalPayable}</span>
            </div>
          </div>

          <div className="p-3 rounded bg-[#f2f9eb] border border-[#cde5b8] text-xs text-[#2f661b] flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#d99100] shrink-0" />
            <span>
              You&apos;ll earn <strong>+{earnedCoinsPreview} Tatsam Coins</strong> (worth{" "}
              <strong>₹{earnedCoinsPreview / 10}</strong>) for your next order!
            </span>
          </div>

          <div className="p-3 rounded bg-[#f2f9eb] text-xs text-[#2f661b] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Orders are verified and recorded directly in our order system.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
