import { Award, Home, LayoutGrid, Percent, User } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function MobileBottomNav() {
  const {
    route,
    user,
    navigate,
    setIsAuthModalOpen,
    isCartOpen,
    isSearchOpen,
    isMobileMenuOpen,
    isAuthModalOpen,
  } = useStore();

  // Hide behind fullscreen modals/drawers or inside sticky-bar Product Detail & Checkout pages
  const path = route?.pathname || "/";
  if (
    isCartOpen ||
    isSearchOpen ||
    isMobileMenuOpen ||
    isAuthModalOpen ||
    path.startsWith("/products/") ||
    path === "/checkout"
  ) {
    return null;
  }

  const isBestseller = route?.search?.get("bestseller") === "true";
  const isHome = path === "/";
  const isCategories =
    (path === "/shop" && !isBestseller) ||
    (path.startsWith("/categories/") && !path.includes("combos"));
  const isBestSellersTab = path === "/shop" && isBestseller;
  const isOffersTab = path === "/categories/combos";
  const isAccountTab =
    path === "/account" || path === "/orders" || path === "/wishlist";

  const items = [
    {
      label: "Home",
      Icon: Home,
      active: isHome,
      onClick: () => navigate("/"),
    },
    {
      label: "Categories",
      Icon: LayoutGrid,
      active: isCategories,
      onClick: () => navigate("/shop"),
    },
    {
      label: "Best Sellers",
      Icon: Award,
      active: isBestSellersTab,
      onClick: () => navigate("/shop?bestseller=true"),
    },
    {
      label: "Offers",
      Icon: Percent,
      active: isOffersTab,
      onClick: () => navigate("/categories/combos"),
    },
    {
      label: "Account",
      Icon: User,
      active: isAccountTab,
      onClick: () => {
        if (user) navigate("/account");
        else setIsAuthModalOpen(true);
      },
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#e5e7eb] shadow-[0_-4px_16px_rgba(30,31,36,0.06)] grid grid-cols-5 h-[58px] px-1 pb-[env(safe-area-inset-bottom)]"
    >
      {items.map(({ label, Icon, active, onClick }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] transition-colors ${
            active
              ? "text-[#225824] font-bold"
              : "text-[#515151] font-medium hover:text-[#225824]"
          }`}
        >
          <Icon
            className={`w-[19px] h-[19px] ${
              active ? "stroke-[2.3]" : "stroke-[1.75]"
            }`}
          />
          <span className="leading-none truncate max-w-full px-0.5">{label}</span>
        </button>
      ))}
    </nav>
  );
}
