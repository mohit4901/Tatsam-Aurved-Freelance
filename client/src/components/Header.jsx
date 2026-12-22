import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X, Plus, Minus, Heart } from "lucide-react";
import {
  BRAND_ASSETS,
  MEGA_MENU_CATEGORIES,
  MEGA_MENU_WELLNESS_CONCERNS,
} from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons";
import ComboTickerStrip from "./ComboTickerStrip";

export default function Header() {
  const {
    route,
    totals,
    user,
    navigate,
    navigateToSection,
    setIsCartOpen,
    setIsSearchOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setIsAuthModalOpen,
  } = useStore();

  const activeCategory = route?.search?.get("category") || "";
  const isMenActive = activeCategory === "immunity-and-vitality";
  const isWomenActive = activeCategory === "womens-health";

  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const headerRef = useRef(null);
  const closeTimerRef = useRef(null);

  const openProductsMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsProductsOpen(true);
  };

  const scheduleCloseProductsMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsProductsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setIsProductsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const goCategory = (slug) => {
    setIsProductsOpen(false);
    if (slug === "bestseller") navigate("/shop?bestseller=true");
    else navigate(`/categories/${slug}`);
  };

  return (
    <>
      {/* Desktop Top Secondary Bar */}
      <div className="hidden lg:flex h-10 w-full bg-white">
        <div className="w-[324px] shrink-0 flex">
          <button
            type="button"
            onClick={() => navigate("/shop?category=immunity-and-vitality")}
            className={`flex-1 flex items-center justify-center border-y border-r border-[#d8d9e0] text-sm leading-5 transition-colors hover:bg-[#75ba4b]/10 ${
              isMenActive
                ? "bg-[#f2f9eb] font-semibold text-[#36851b]"
                : "bg-white font-medium text-[#1e1f24]"
            }`}
          >
            Men
          </button>
          <button
            type="button"
            onClick={() => navigate("/shop?category=womens-health")}
            className={`flex-1 flex items-center justify-center border-y border-r border-[#d8d9e0] text-sm leading-5 transition-colors hover:bg-[#75ba4b]/10 ${
              isWomenActive
                ? "bg-[#f2f9eb] font-semibold text-[#36851b]"
                : "bg-white font-normal text-[#1e1f24]"
            }`}
          >
            Women
          </button>
        </div>
        <div className="flex-1 bg-[#75ba4b] text-white text-sm xl:text-base leading-6 font-normal flex items-center justify-center">
          Tatsam Ayurved — Pure, Natural &amp; Trusted Ayurvedic Care • Free Shipping Above ₹399
        </div>
      </div>

      {/* Mobile Top 3-Column Utility Bar */}
      <div className="grid grid-cols-3 lg:hidden border-b border-[#d8d9e0] text-xs leading-4">
        <button
          type="button"
          onClick={() => navigate("/shop?category=immunity-and-vitality")}
          className={`py-3.5 px-2.5 flex items-center justify-between border-r border-[#d8d9e0] font-medium ${
            isMenActive ? "bg-[#f2f9eb] text-[#36851b]" : "bg-white text-[#1e1f24]"
          }`}
        >
          <span>Men</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#36851b]" />
        </button>
        <button
          type="button"
          onClick={() => navigate("/shop?category=womens-health")}
          className={`py-3.5 px-2.5 flex items-center justify-between border-r border-[#d8d9e0] font-medium ${
            isWomenActive ? "bg-[#f2f9eb] text-[#36851b]" : "bg-white text-[#1e1f24]"
          }`}
        >
          <span>Women</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#36851b]" />
        </button>
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="bg-[#ffd816] text-[#1e1f24] py-3.5 px-2.5 flex items-center justify-between font-medium"
        >
          <span>My Orders</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#1e1f24]" />
        </button>
      </div>

      {/* Sticky Main Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-50 bg-white border-b border-[#d8d9e0] shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
      >
        {/* Desktop Header */}
        <div className="hidden lg:flex h-[68px] px-10 py-2 items-center justify-between relative">
          <nav className="flex items-center gap-6 xl:gap-7 text-sm leading-5 text-[#1e1f24]">
            <button
              type="button"
              onMouseEnter={openProductsMenu}
              onMouseLeave={scheduleCloseProductsMenu}
              onClick={() => setIsProductsOpen((prev) => !prev)}
              className={`flex items-center gap-1.5 hover:text-[#2f661b] transition-colors py-5 font-medium ${
                isProductsOpen ? "text-[#36851b]" : ""
              }`}
            >
              <span>Products</span>
              {isProductsOpen ? (
                <Minus className="w-3.5 h-3.5 stroke-[2]" />
              ) : (
                <Plus className="w-3.5 h-3.5 stroke-[2]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/shop?bestseller=true")}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Bestsellers
            </button>

            <a
              href="/categories/combos"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  navigate("/categories/combos");
                }
              }}
              className={`inline-flex items-center gap-1.5 py-2 font-semibold transition-colors ${
                activeCategory === "combos"
                  ? "text-[#36851b]"
                  : "text-[#1e1f24] hover:text-[#36851b]"
              }`}
            >
              <span>Combos</span>
              <span className="px-1.5 py-0.5 rounded-[3px] bg-[#ffd816] text-[#1e1f24] text-[10px] font-bold uppercase leading-none">
                Save
              </span>
            </a>

            <a
              href="/journal"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  navigate("/journal");
                }
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Journal
            </a>

            <a
              href="/about"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  navigate("/about");
                }
              }}
              className="hidden xl:inline-block hover:text-[#2f661b] transition-colors py-2"
            >
              About
            </a>

            <a
              href="/contact"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  navigate("/contact");
                }
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Contact
            </a>
          </nav>

          {/* Center Logo */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
            aria-label="Tatsam Ayurved Home"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Tatsam Ayurved"
              width={460}
              height={339}
              decoding="async"
              className="h-[54px] w-auto object-contain"
            />
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-3.5 xl:gap-4">
            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                setIsSearchOpen(true);
              }}
              className="p-1.5 text-[#1e1f24] hover:text-[#36851b] transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                navigate("/wishlist");
              }}
              className="relative p-1.5 text-[#1e1f24] hover:text-[#36851b] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {user?.wishlist?.length > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#1e1f24] text-white text-[10px] font-semibold flex items-center justify-center">
                  {user.wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                if (user) navigate("/account");
                else setIsAuthModalOpen(true);
              }}
              className="p-1.5 text-[#1e1f24] hover:text-[#36851b] transition-colors flex items-center gap-1"
              aria-label="Account"
            >
              <User className="w-5 h-5 stroke-[1.75]" />
              {user && (
                <span className="text-xs font-semibold max-w-[70px] truncate hidden xl:inline">
                  {user.name.split(" ")[0]}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                setIsCartOpen(true);
              }}
              className="relative p-1.5 text-[#1e1f24] hover:text-[#36851b] transition-colors"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
              {totals.count > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#75ba4b] text-white text-[11px] font-semibold flex items-center justify-center leading-none">
                  {totals.count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                navigate("/shop");
              }}
              className="flex items-center justify-center h-12 px-4 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm leading-5 font-semibold tracking-[-0.4px] whitespace-nowrap hover:opacity-90 transition-opacity"
            >
              <span>Shop Remedies |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="flex lg:hidden h-[58px] px-4 py-1 items-center justify-between relative">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="w-11 h-11 -ml-2 flex items-center justify-center text-[#1e1f24] transition-transform duration-200 active:scale-90"
            aria-label="Toggle navigation menu"
          >
            <span
              className={`transition-transform duration-300 ${
                isMobileMenuOpen ? "rotate-90" : "rotate-0"
              }`}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 stroke-[1.8]" />
              ) : (
                <Menu className="w-6 h-6 stroke-[1.8]" />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
            aria-label="Tatsam Ayurved Home"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Tatsam Ayurved"
              width={460}
              height={339}
              decoding="async"
              className="h-12 max-w-[140px] w-auto object-contain"
            />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-1.5 text-[#1e1f24]"
              aria-label="Search"
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => (user ? navigate("/account") : setIsAuthModalOpen(true))}
              className="p-1.5 text-[#1e1f24]"
              aria-label="Account"
            >
              <User className="w-5 h-5 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-1.5 text-[#1e1f24]"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
              {totals.count > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#75ba4b] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                  {totals.count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu */}
        <div
          onMouseEnter={openProductsMenu}
          onMouseLeave={scheduleCloseProductsMenu}
          className={`hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#d8d9e0] shadow-xl z-40 transition-all duration-200 origin-top ${
            isProductsOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }`}
        >
          <div className="px-10 py-8 max-w-[1440px] mx-auto">
            <div className="max-w-[780px]">
              <div className="grid grid-cols-[320px_1fr] gap-10 items-stretch">
                <div className="bg-[#fefce8] rounded-[6px] p-7">
                  <p className="text-[18px] leading-6 font-bold text-[#1e1f24] mb-6">
                    Shop by Categories
                  </p>
                  <ul className="space-y-4">
                    {MEGA_MENU_CATEGORIES.map((cat) => (
                      <li key={cat.label}>
                        <button
                          type="button"
                          onClick={() => goCategory(cat.slug)}
                          className="text-[15px] leading-5 font-normal text-[#1e1f24] hover:text-[#36851b] transition-colors block text-left w-full"
                        >
                          {cat.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white py-7 px-4">
                  <p className="text-[18px] leading-6 font-bold text-[#1e1f24] mb-6">
                    Shop by Root Cause
                  </p>
                  <ul className="space-y-4">
                    {MEGA_MENU_WELLNESS_CONCERNS.map((item) => (
                      <li key={item.label}>
                        <button
                          type="button"
                          onClick={() => goCategory(item.slug)}
                          className="text-[15px] leading-6 font-normal text-[#1e1f24] hover:text-[#36851b] transition-colors block text-left w-full"
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsProductsOpen(false);
                  navigateToSection("#root-causes");
                }}
                className="mt-6 w-full h-[52px] bg-[#ffd816] text-[#1e1f24] rounded-[6px] font-bold text-[16px] tracking-[-0.2px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <span>Explore Root Causes &amp; Remedies |</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Announcement Bar */}
      <div className="lg:hidden bg-[#75ba4b] text-white text-xs leading-4 py-2 text-center font-normal">
        100% Pure Ayurvedic Formulations • Free Shipping Above ₹399
      </div>

      {/* Slim Infinite X-Scroll Combo Highlight Strip */}
      <ComboTickerStrip />

      {/* Animated Mobile Sidebar Drawer */}
      <div
        className={`fixed inset-0 top-[101px] z-50 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-black/45 transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside
          className={`relative w-full max-w-[390px] h-full bg-white flex flex-col shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex-1 px-4 py-4 overflow-y-auto divide-y divide-[#efefef]">
            <div className="py-3">
              <button
                type="button"
                onClick={() =>
                  setMobileAccordion(
                    mobileAccordion === "categories" ? null : "categories"
                  )
                }
                className="w-full flex items-center justify-between text-base font-semibold text-[#1e1f24] py-1"
              >
                <span>Shop by Categories</span>
                {mobileAccordion === "categories" ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  mobileAccordion === "categories"
                    ? "grid-rows-[1fr] opacity-100 mt-2"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <ul className="overflow-hidden pl-2 space-y-2">
                  {MEGA_MENU_CATEGORIES.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => goCategory(item.slug)}
                        className="block py-1 text-sm text-[#62636c] text-left w-full"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="py-3">
              <button
                type="button"
                onClick={() =>
                  setMobileAccordion(
                    mobileAccordion === "concerns" ? null : "concerns"
                  )
                }
                className="w-full flex items-center justify-between text-base font-semibold text-[#1e1f24] py-1"
              >
                <span>Shop by Root Cause</span>
                {mobileAccordion === "concerns" ? (
                  <Minus className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  mobileAccordion === "concerns"
                    ? "grid-rows-[1fr] opacity-100 mt-2"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <ul className="overflow-hidden pl-2 space-y-2">
                  {MEGA_MENU_WELLNESS_CONCERNS.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => goCategory(item.slug)}
                        className="block py-1 text-sm text-[#62636c] text-left w-full"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/wishlist")}
              className="block py-4 text-sm text-[#1e1f24] w-full text-left"
            >
              My Wishlist
            </button>
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="block py-4 text-sm text-[#1e1f24] w-full text-left"
            >
              My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="block py-4 text-sm text-[#1e1f24] w-full text-left"
            >
              Contact &amp; Policies
            </button>
          </div>

          <div className="p-4 border-t border-[#efefef] bg-white flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                if (user) navigate("/account");
                else setIsAuthModalOpen(true);
              }}
              className="flex-1 h-12 px-4 rounded-[4px] border border-[#d8d9e0] text-[#1e1f24] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>{user ? "My Account" : "Log in |"}</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="flex-[1.5] h-12 px-4 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold tracking-[-0.4px] flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Shop All |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
