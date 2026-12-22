import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getCustomerToken, setCustomerToken } from "../services/api";
import businessConfigFallback from "../config/business.config.json";
import { trackAddToCart } from "../utils/analytics";

const StoreContext = createContext(null);
const CART_STORAGE_KEY = "tatsam_cart_v1";

function parseLocation() {
  const pathname = window.location.pathname || "/";
  const search = new URLSearchParams(window.location.search || "");
  return { pathname, search };
}

export function StoreProvider({ children }) {
  const [route, setRoute] = useState(() => parseLocation());
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [businessConfig, setBusinessConfig] = useState(businessConfigFallback);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(getCustomerToken()));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // Handle browser back/forward
  useEffect(() => {
    const onPopState = () => setRoute(parseLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to, { scrollTop = true } = {}) => {
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    window.history.pushState({}, "", to);
    setRoute(parseLocation());
    if (scrollTop) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  const navigateToSection = useCallback(
    (selector) => {
      setIsMobileMenuOpen(false);
      if (route.pathname !== "/") {
        window.history.pushState({}, "", "/");
        setRoute(parseLocation());
        setTimeout(() => {
          document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [route.pathname]
  );

  // Load centralized catalog & business config from API
  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [prodRes, catRes, cfgRes] = await Promise.all([
        api.getProducts({ limit: 50 }),
        api.getCategories(),
        api.getBusinessConfig().catch(() => businessConfigFallback),
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setBusinessConfig(cfgRes || businessConfigFallback);
    } catch (err) {
      setCatalogError(err.message);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Load authenticated customer profile if token exists
  const refreshUser = useCallback(async () => {
    if (!getCustomerToken()) {
      setUser(null);
      setAuthLoading(false);
      return;
    }
    try {
      const res = await api.getMe();
      setUser(res.user);
    } catch {
      setCustomerToken(null);
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    setCustomerToken(null);
    setUser(null);
  }, []);

  const addToCart = useCallback((product, variant = null, quantity = 1) => {
    const activeVariant =
      variant ||
      product.variants?.find((v) => v.isDefault) ||
      product.variants?.[0] || {
        label: product.sizeQuantity,
        sku: product.sku,
        regularPrice: product.regularPrice,
        salePrice: product.salePrice,
      };

    const lineKey = `${product.slug}__${activeVariant.label || "default"}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.lineKey === lineKey);
      if (existing) {
        return prev.map((i) =>
          i.lineKey === lineKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          lineKey,
          productId: product._id || product.slug,
          slug: product.slug,
          name: product.name,
          categoryName: product.categoryName,
          variantLabel: activeVariant.label,
          sku: activeVariant.sku || product.sku,
          image: product.primaryImage,
          price: activeVariant.salePrice ?? product.salePrice,
          mrp: activeVariant.regularPrice ?? product.regularPrice,
          quantity,
        },
      ];
    });
    trackAddToCart(product, quantity, activeVariant.salePrice ?? product.salePrice);
  }, []);

  const incrementQty = useCallback((lineKey) => {
    setCart((prev) =>
      prev.map((i) => (i.lineKey === lineKey ? { ...i, quantity: i.quantity + 1 } : i))
    );
  }, []);

  const decrementQty = useCallback((lineKey) => {
    setCart((prev) =>
      prev
        .map((i) => (i.lineKey === lineKey ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((lineKey) => {
    setCart((prev) => prev.filter((i) => i.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const getProductQty = useCallback(
    (slug, variantLabel = null) => {
      return cart
        .filter((i) => i.slug === slug && (!variantLabel || i.variantLabel === variantLabel))
        .reduce((sum, i) => sum + i.quantity, 0);
    },
    [cart]
  );

  const totals = useMemo(() => {
    const count = cart.reduce((acc, i) => acc + i.quantity, 0);
    const totalMrp = cart.reduce((acc, i) => acc + i.mrp * i.quantity, 0);
    const subtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const discount = Math.max(0, totalMrp - subtotal);
    const threshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
    const stdShipping = businessConfig?.shipping?.standardShippingChargeInr ?? 49;
    const shippingCharge = subtotal === 0 || subtotal >= threshold ? 0 : stdShipping;
    const totalAmount = subtotal + shippingCharge;
    return { count, totalMrp, subtotal, discount, shippingCharge, totalAmount, threshold };
  }, [cart, businessConfig]);

  const isWishlisted = useCallback(
    (productIdOrSlug) => {
      if (!user?.wishlist) return false;
      return user.wishlist.some(
        (w) =>
          w === productIdOrSlug ||
          w?._id === productIdOrSlug ||
          w?.slug === productIdOrSlug
      );
    },
    [user]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!user) {
        setIsAuthModalOpen(true);
        return;
      }
      const id = product._id;
      if (!id) return;
      const res = await api.toggleWishlist(id);
      setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
    },
    [user]
  );

  const value = useMemo(
    () => ({
      route,
      navigate,
      navigateToSection,
      products,
      categories,
      catalogLoading,
      catalogError,
      refreshCatalog,
      businessConfig,
      cart,
      totals,
      addToCart,
      incrementQty,
      decrementQty,
      removeFromCart,
      clearCart,
      getProductQty,
      user,
      setUser,
      authLoading,
      refreshUser,
      logout,
      isWishlisted,
      toggleWishlist,
      isCartOpen,
      setIsCartOpen,
      isSearchOpen,
      setIsSearchOpen,
      isMobileMenuOpen,
      setIsMobileMenuOpen,
      isAuthModalOpen,
      setIsAuthModalOpen,
    }),
    [
      route,
      navigate,
      navigateToSection,
      products,
      categories,
      catalogLoading,
      catalogError,
      refreshCatalog,
      businessConfig,
      cart,
      totals,
      addToCart,
      incrementQty,
      decrementQty,
      removeFromCart,
      clearCart,
      getProductQty,
      user,
      authLoading,
      refreshUser,
      logout,
      isWishlisted,
      toggleWishlist,
      isCartOpen,
      isSearchOpen,
      isMobileMenuOpen,
      isAuthModalOpen,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
