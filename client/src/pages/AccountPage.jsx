import { useEffect, useLayoutEffect, useState } from "react";
import { Coins, Heart, LogOut, MapPin, Package, Trash2, User } from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";

export default function AccountPage({ initialTab = "profile" }) {
  const {
    user,
    authLoading,
    refreshUser,
    logout,
    navigate,
    setIsAuthModalOpen,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const [tab, setTab] = useState(initialTab);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersNonce, setOrdersNonce] = useState(0);
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileSaved, setProfileSaved] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [tab]);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || "", phone: user.phone || "" });
    }
  }, [user]);

  useEffect(() => {
    if (user && tab === "orders") {
      let active = true;
      setOrdersLoading(true);
      setOrdersError("");
      api
        .getMyOrders()
        .then((res) => {
          if (active) setOrders(res.orders || []);
        })
        .catch((err) => {
          if (active) {
            setOrders([]);
            setOrdersError(err?.message || "Unable to fetch orders right now. Please try again.");
          }
        })
        .finally(() => {
          if (active) setOrdersLoading(false);
        });
      return () => {
        active = false;
      };
    }
    return undefined;
  }, [user, tab, ordersNonce]);

  if (authLoading) {
    return (
      <div className="py-20 text-center text-sm text-[#62636c]">
        {tab === "orders" ? "Loading your orders..." : "Loading your account..."}
      </div>
    );
  }

  if (!user) {
    const isOrdersView = tab === "orders";
    return (
      <div className="max-w-[480px] mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1e1f24]">
          {isOrdersView ? "My Orders & Tracking" : "Customer Account"}
        </h1>
        <p className="mt-2 text-sm text-[#62636c]">
          {isOrdersView
            ? "Sign in with your email and password to view your placed orders, live shipment status, and WhatsApp tracking updates."
            : "Log in or create an account to view your profile, saved addresses, wishlist, and order tracking."}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="h-12 px-8 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold"
          >
            Log in / Sign up
          </button>
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="h-12 px-6 rounded-[4px] border border-[#d8d9e0] bg-white text-[#1e1f24] text-sm font-semibold"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.updateProfile(profileForm);
    await refreshUser();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    await api.addAddress(addrForm);
    setAddrForm({
      label: "Home",
      fullName: "",
      phone: "",
      line1: "",
      city: "",
      state: "",
      pincode: "",
    });
    await refreshUser();
  };

  return (
    <div className="bg-[#f9f9fb] min-h-[75vh] py-8 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1180px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#d8d9e0]">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#1e1f24]">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-[#62636c]">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-[#d8d9e0] bg-white text-xs font-semibold text-[#1e1f24] hover:bg-[#f5f5f5] self-start"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>

        {/* Tatsam Coins Wallet Summary Strip */}
        <div className="mt-5 rounded-[10px] bg-gradient-to-r from-[#fef7e0] via-[#fffbec] to-[#f2f9eb] border border-[#f2dca0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#ffd816]/35 border border-[#e6be00] flex items-center justify-center shrink-0">
              <Coins className="w-6 h-6 text-[#b37400]" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c5200]">
                Tatsam Coins Balance
              </p>
              <p className="text-xl font-black text-[#1e1f24] leading-tight">
                {Number(user.coinsBalance || 0)} Coins{" "}
                <span className="text-sm font-semibold text-[#36851b]">
                  (Worth ₹{Number(user.coinsBalance || 0) / 10} off)
                </span>
              </p>
            </div>
          </div>
          <p className="text-xs text-[#515151]">
            10 Coins = ₹1 • &lt;₹1,000 → 100 coins • ₹1,000+ → 200 • ₹2,000+ → 300 (+100 per ₹1,000)
          </p>
        </div>

        {/* Account Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "profile", label: "Profile & Addresses", icon: User },
            { id: "orders", label: "My Orders", icon: Package },
            { id: "coins", label: `Rewards (${Number(user.coinsBalance || 0)} Coins)`, icon: Coins },
            { id: "wishlist", label: `Wishlist (${user.wishlist?.length || 0})`, icon: Heart },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] text-sm font-medium border ${
                tab === id
                  ? "bg-[#1e1f24] text-white border-[#1e1f24]"
                  : "bg-white text-[#1e1f24] border-[#d8d9e0]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "profile" && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-[#e7e8ec] rounded-[8px] p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[#1e1f24]">Personal Details</h2>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="Full Name"
                className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
              />
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="Mobile Number"
                className="w-full h-11 px-3.5 rounded-[4px] border border-[#d8d9e0] text-sm"
              />
              <button
                type="submit"
                className="h-11 px-6 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
              >
                Save Changes
              </button>
              {profileSaved && (
                <span className="ml-3 text-xs font-semibold text-[#36851b]">
                  Profile saved!
                </span>
              )}
            </form>

            <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#1e1f24] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#36851b]" />
                <span>Saved Addresses</span>
              </h2>
              {user.addresses?.length > 0 ? (
                <div className="space-y-2.5">
                  {user.addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className="p-3.5 rounded-[6px] border border-[#efefef] flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#1e1f24]">
                          {addr.fullName} ({addr.label})
                        </p>
                        <p className="text-[#515151] mt-1">
                          {addr.line1}, {addr.city}, {addr.state} - {addr.pincode} • {addr.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteAddress(addr._id);
                          refreshUser();
                        }}
                        className="text-[#ef4444] p-1"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#62636c]">No saved addresses yet.</p>
              )}

              <form onSubmit={handleAddAddress} className="pt-3 border-t border-[#efefef] grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  placeholder="Recipient Name"
                  className="h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <input
                  type="tel"
                  required
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  placeholder="Phone"
                  className="h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <input
                  type="text"
                  required
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                  placeholder="Address Line"
                  className="col-span-2 h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <input
                  type="text"
                  required
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  placeholder="City"
                  className="h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <input
                  type="text"
                  required
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  placeholder="State"
                  className="h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  placeholder="Pincode"
                  className="h-10 px-3 rounded-[4px] border border-[#d8d9e0] text-xs"
                />
                <button
                  type="submit"
                  className="h-10 rounded-[4px] bg-[#1e1f24] text-white text-xs font-semibold"
                >
                  Add Address
                </button>
              </form>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="mt-6 space-y-4">
            {ordersLoading ? (
              <div className="space-y-3">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="h-28 bg-white border border-[#e7e8ec] rounded-[8px] animate-pulse"
                  />
                ))}
              </div>
            ) : ordersError ? (
              <div className="bg-white border border-red-200 rounded-[8px] p-8 text-center">
                <p className="text-sm font-semibold text-[#ef4444]">{ordersError}</p>
                <button
                  type="button"
                  onClick={() => setOrdersNonce((n) => n + 1)}
                  className="mt-4 h-10 px-5 rounded-[4px] bg-[#1e1f24] text-white text-sm font-semibold"
                >
                  Retry Loading Orders
                </button>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-10 text-center">
                <p className="text-base font-bold text-[#1e1f24]">No orders yet</p>
                <button
                  type="button"
                  onClick={() => navigate("/shop")}
                  className="mt-4 h-10 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-[#e7e8ec] rounded-[8px] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#efefef]">
                    <div>
                      <p className="text-sm font-bold text-[#1e1f24]">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#62636c]">
                        {new Date(order.createdAt).toLocaleString()} • {order.paymentMethod} ({order.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#f2f9eb] text-[#36851b] text-xs font-semibold">
                        {order.orderStatus}
                      </span>
                      <span className="text-sm font-bold text-[#1e1f24]">
                        ₹{order.totalAmount}
                      </span>
                    </div>
                  </div>
                  {(order.coinsEarned > 0 || order.coinsRedeemed > 0) && (
                    <div className="flex flex-wrap gap-2 text-xs">
                      {order.coinsEarned > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#f2f9eb] border border-[#cde5b8] text-[#36851b] font-semibold">
                          <Coins className="w-3 h-3" />+{order.coinsEarned} coins earned
                        </span>
                      )}
                      {order.coinsRedeemed > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#fef7e0] border border-[#f5dfa0] text-[#7c5200] font-semibold">
                          -{order.coinsRedeemed} coins redeemed (₹{order.coinDiscountInr} off)
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 object-contain rounded bg-[#f8faf6]"
                          />
                          <div>
                            <p className="font-semibold text-[#1e1f24]">{item.name}</p>
                            <p className="text-[#62636c]">
                              {item.variantLabel} × {item.quantity} — ₹{item.price * item.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {order.shipment && (
                      <div className="bg-[#f9f9fb] rounded p-3.5 text-xs space-y-1.5">
                        <p className="font-bold text-[#1e1f24]">
                          Shipment Status: {order.shipment.status}
                        </p>
                        {order.shipment.trackingNumber && (
                          <p className="text-[#515151]">
                            Tracking #: {order.shipment.trackingNumber}
                          </p>
                        )}
                        {order.deliveryPartner && (
                          <p className="text-[#515151]">
                            Partner: {order.deliveryPartner.name} ({order.deliveryPartner.phone})
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "coins" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { range: "Under ₹1,000", coins: "100 Coins", value: "₹10 Off" },
                { range: "₹1,000 – ₹1,999", coins: "200 Coins", value: "₹20 Off" },
                { range: "₹2,000 – ₹2,999", coins: "300 Coins", value: "₹30 Off" },
                { range: "Every +₹1,000", coins: "+100 Coins", value: "+₹10 Off" },
              ].map((tier) => (
                <div
                  key={tier.range}
                  className="bg-white border border-[#e7e8ec] rounded-[8px] p-4 text-center"
                >
                  <p className="text-xs font-medium text-[#62636c]">{tier.range}</p>
                  <p className="mt-1 text-lg font-bold text-[#1e1f24]">{tier.coins}</p>
                  <p className="text-xs font-semibold text-[#36851b]">{tier.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-6">
              <h2 className="text-base font-bold text-[#1e1f24] mb-4">
                Tatsam Coins History
              </h2>
              {!user.coinsHistory?.length ? (
                <p className="text-sm text-[#62636c]">
                  No coin transactions yet. Place an order to start earning coins automatically!
                </p>
              ) : (
                <div className="divide-y divide-[#efefef]">
                  {[...user.coinsHistory].reverse().map((entry, idx) => (
                    <div
                      key={`${entry.orderNumber}-${idx}`}
                      className="py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#1e1f24]">
                          {entry.note || entry.type}
                        </p>
                        <p className="text-xs text-[#62636c]">
                          {entry.createdAt
                            ? new Date(entry.createdAt).toLocaleString()
                            : ""}
                        </p>
                      </div>
                      <span
                        className={`font-bold shrink-0 ${
                          entry.coins >= 0 ? "text-[#36851b]" : "text-[#b37400]"
                        }`}
                      >
                        {entry.coins >= 0 ? `+${entry.coins}` : entry.coins} coins
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "wishlist" && (
          <div className="mt-6">
            {!user.wishlist?.length ? (
              <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-10 text-center">
                <p className="text-base font-bold text-[#1e1f24]">Your wishlist is empty</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {user.wishlist.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white border border-[#e7e8ec] rounded-[8px] p-4 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="h-40 w-full rounded bg-[#f8faf6] p-3 flex items-center justify-center mb-3"
                    >
                      <img
                        src={item.primaryImage}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                      />
                    </button>
                    <p className="text-sm font-bold text-[#1e1f24] line-clamp-2">{item.name}</p>
                    <p className="mt-1 text-sm font-bold">₹{item.salePrice}</p>
                    <div className="mt-auto pt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(item);
                          setIsCartOpen(true);
                        }}
                        className="flex-1 h-9 rounded bg-[#75ba4b] text-white text-xs font-semibold"
                      >
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        className="px-3 h-9 rounded border border-[#d8d9e0] text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
