import { createContext, useContext, useMemo, useState } from "react";
import { PRODUCTS } from "../data/homepageData";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const incrementQty = (productId) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const decrementQty = (productId) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty - 1 } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  const getItemQty = (productId) => {
    return cart.find((item) => item.id === productId)?.qty || 0;
  };

  const totals = useMemo(() => {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    const totalMrp = cart.reduce((acc, item) => acc + item.mrp * item.qty, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const discount = totalMrp - subtotal;
    return { count, totalMrp, subtotal, discount };
  }, [cart]);

  const value = {
    products: PRODUCTS,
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
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isQuizModalOpen,
    setIsQuizModalOpen,
    isLoginModalOpen,
    setIsLoginModalOpen,
    activeVideoModal,
    setActiveVideoModal,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
