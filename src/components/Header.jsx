import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X, Plus, Minus } from "lucide-react";
import {
  ASSETS,
  MEGA_MENU_CATEGORIES,
  MEGA_MENU_ROOT_CAUSES,
} from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons";

export default function Header() {
  const {
    totals,
    setIsCartOpen,
    setIsSearchOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    setIsQuizModalOpen,
    setIsLoginModalOpen,
    goHome,
  } = useStore();

  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setIsProductsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const scrollToTarget = (selector) => {
    setIsProductsOpen(false);
    setIsMobileMenuOpen(false);
    if (selector.startsWith("#")) {
      goHome(selector);
    }
  };

  return (
    <>
      {/* Desktop Top Secondary Bar */}
      <div className="hidden lg:flex h-10 w-full bg-white">
        <div className="w-[324px] shrink-0 flex">
          <a
            href="#products-section"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#products-section");
            }}
            className="flex-1 flex items-center justify-center border-y border-r border-[#d8d9e0] text-sm leading-5 font-medium text-[#1e1f24] bg-white hover:bg-[#75ba4b]/10 transition-colors"
          >
            All Remedies
          </a>
          <a
            href="#root-causes"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("#root-causes");
            }}
            className="flex-1 flex items-center justify-center border-y border-r border-[#d8d9e0] text-sm leading-5 font-normal text-[#1e1f24] bg-white hover:bg-[#75ba4b]/10 transition-colors"
          >
            Health Care
          </a>
        </div>
        <div className="flex-1 bg-[#75ba4b] text-white text-sm xl:text-base leading-6 font-normal flex items-center justify-center">
          100% Pure Ayurvedic Formulations • Free Shipping Above ₹399
        </div>
      </div>

      {/* Mobile Top 3-Column Utility Bar */}
      <div className="grid grid-cols-3 lg:hidden border-b border-[#d8d9e0] text-xs leading-4">
        <a
          href="#products-section"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget("#products-section");
          }}
          className="bg-white text-[#1e1f24] py-3.5 px-2.5 flex items-center justify-between border-r border-[#d8d9e0] font-medium active:bg-[#f5f5f5] transition-colors"
        >
          <span>Remedies</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#36851b]" />
        </a>
        <a
          href="#root-causes"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget("#root-causes");
          }}
          className="bg-white text-[#1e1f24] py-3.5 px-2.5 flex items-center justify-between border-r border-[#d8d9e0] active:bg-[#f5f5f5] transition-colors"
        >
          <span>Concerns</span>
          <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#36851b]" />
        </a>
        <button
          type="button"
          onClick={() => setIsQuizModalOpen(true)}
          className="bg-[#ffd816] text-[#1e1f24] py-3.5 px-2.5 flex items-center justify-between font-medium active:opacity-85 transition-opacity"
        >
          <span>Health Quiz</span>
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
          {/* Left Navigation */}
          <nav className="flex items-center gap-6 xl:gap-7 text-sm leading-5 text-[#1e1f24]">
            <button
              type="button"
              onClick={() => setIsProductsOpen(!isProductsOpen)}
              className="flex items-center gap-1.5 hover:text-[#2f661b] transition-colors py-2 font-medium"
            >
              <span>Products</span>
              <span className="transition-transform duration-200">
                {isProductsOpen ? (
                  <Minus className="w-3.5 h-3.5 stroke-[2]" />
                ) : (
                  <Plus className="w-3.5 h-3.5 stroke-[2]" />
                )}
              </span>
            </button>

            <a
              href="#root-causes"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#root-causes");
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Concerns
            </a>

            <a
              href="#why-tatsam"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#why-tatsam");
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Why Tatsam
            </a>

            <a
              href="#results-section"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#results-section");
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              Stories
            </a>

            <a
              href="#faq-section"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#faq-section");
              }}
              className="hover:text-[#2f661b] transition-colors py-2"
            >
              FAQs
            </a>
          </nav>

          {/* Center Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
            aria-label="Tatsam Ayurveda Home"
          >
            <img
              src={ASSETS.logo}
              alt="Tatsam Ayurveda"
              width={460}
              height={339}
              decoding="async"
              className="h-[54px] w-auto object-contain"
            />
          </a>

          {/* Right Actions */}
          <div className="flex items-center gap-4 xl:gap-5">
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
                setIsLoginModalOpen(true);
              }}
              className="p-1.5 text-[#1e1f24] hover:text-[#36851b] transition-colors"
              aria-label="Account login"
            >
              <User className="w-5 h-5 stroke-[1.75]" />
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
                <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#75ba4b] text-white text-[11px] font-semibold flex items-center justify-center leading-none transition-transform duration-200 scale-100">
                  {totals.count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                setIsQuizModalOpen(true);
              }}
              className="flex items-center justify-center h-12 px-4 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm leading-5 font-semibold tracking-[-0.4px] whitespace-nowrap hover:opacity-90 transition-opacity"
            >
              <span>Wellness Finder |</span>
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

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center"
            aria-label="Tatsam Ayurveda Home"
          >
            <img
              src={ASSETS.logo}
              alt="Tatsam Ayurveda"
              width={460}
              height={339}
              decoding="async"
              className="h-12 max-w-[150px] w-auto object-contain"
            />
          </a>

          <div className="flex items-center gap-2.5">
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
              onClick={() => setIsLoginModalOpen(true)}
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

        {/* Desktop Mega-Menu: Products (smooth transition) */}
        <div
          className={`hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#d8d9e0] shadow-xl z-40 transition-all duration-250 origin-top ${
            isProductsOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }`}
        >
          <div className="px-10 py-8 max-w-[1440px] mx-auto">
            <div className="grid grid-cols-[290px_1fr] border border-[#efefef] rounded-[4px] overflow-hidden">
              <div className="bg-[#fffce9] p-6 border-r border-[#efefef]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-4">
                  Shop by Categories
                </p>
                <ul className="space-y-2.5">
                  {MEGA_MENU_CATEGORIES.map((cat) => (
                    <li key={cat.label}>
                      <a
                        href={cat.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget(cat.href);
                        }}
                        className="text-sm font-medium text-[#1e1f24] hover:text-[#36851b] transition-colors block py-1"
                      >
                        {cat.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#62636c] mb-4">
                  Shop by Health Concern
                </p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                  {MEGA_MENU_ROOT_CAUSES.map((cause) => (
                    <a
                      key={cause.label}
                      href={cause.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(cause.href);
                      }}
                      className="text-sm font-medium text-[#1e1f24] hover:text-[#36851b] transition-colors py-1 block"
                    >
                      {cause.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsProductsOpen(false);
                setIsQuizModalOpen(true);
              }}
              className="mt-4 w-full h-12 bg-[#ffd816] text-[#1e1f24] rounded-[4px] font-semibold text-sm tracking-[-0.4px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>Find Your Ayurvedic Remedy |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Green Announcement Bar */}
      <div className="lg:hidden bg-[#75ba4b] text-white text-xs leading-4 py-2 text-center font-normal">
        100% Pure Ayurvedic Formulations • Free Shipping Above ₹399
      </div>

      {/* Animated Mobile Navigation Sidebar Drawer (Slide-in from Left + Backdrop Fade) */}
      <div
        className={`fixed inset-0 top-[101px] z-50 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        {/* Darkened Backdrop */}
        <div
          className="absolute inset-0 bg-black/45 transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Sliding Drawer Panel */}
        <aside
          className={`relative w-full max-w-[390px] h-full bg-white flex flex-col shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex-1 px-4 py-4 overflow-y-auto divide-y divide-[#efefef]">
            {/* Accordion 1: Shop by Categories */}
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
                <span
                  className={`transition-transform duration-250 ${
                    mobileAccordion === "categories" ? "rotate-180" : "rotate-0"
                  }`}
                >
                  {mobileAccordion === "categories" ? (
                    <Minus className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </span>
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
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget(item.href);
                        }}
                        className="block py-1 text-sm text-[#62636c] hover:text-[#36851b]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Accordion 2: Shop by Health Concern */}
            <div className="py-3">
              <button
                type="button"
                onClick={() =>
                  setMobileAccordion(mobileAccordion === "causes" ? null : "causes")
                }
                className="w-full flex items-center justify-between text-base font-semibold text-[#1e1f24] py-1"
              >
                <span>Shop by Health Concern</span>
                <span
                  className={`transition-transform duration-250 ${
                    mobileAccordion === "causes" ? "rotate-180" : "rotate-0"
                  }`}
                >
                  {mobileAccordion === "causes" ? (
                    <Minus className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </span>
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  mobileAccordion === "causes"
                    ? "grid-rows-[1fr] opacity-100 mt-2"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <ul className="overflow-hidden pl-2 space-y-2">
                  {MEGA_MENU_ROOT_CAUSES.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget(item.href);
                        }}
                        className="block py-1 text-sm text-[#62636c] hover:text-[#36851b]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href="#why-tatsam"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#why-tatsam");
              }}
              className="block py-4 text-sm text-[#1e1f24] hover:text-[#36851b]"
            >
              Why Tatsam
            </a>
            <a
              href="#results-section"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#results-section");
              }}
              className="block py-4 text-sm text-[#1e1f24] hover:text-[#36851b]"
            >
              Customer Stories
            </a>
            <a
              href="#faq-section"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#faq-section");
              }}
              className="block py-4 text-sm text-[#1e1f24] hover:text-[#36851b]"
            >
              FAQs
            </a>
          </div>

          {/* Sticky Bottom Mobile Menu CTA */}
          <div className="p-4 border-t border-[#efefef] bg-white flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsLoginModalOpen(true);
              }}
              className="flex-1 h-12 px-4 rounded-[4px] border border-[#d8d9e0] text-[#1e1f24] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Log in |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsQuizModalOpen(true);
              }}
              className="flex-[1.6] h-12 px-4 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold tracking-[-0.4px] flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Wellness Finder |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
