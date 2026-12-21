import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";
import ProductCard from "./ProductCard";

export default function ProductCarouselSection() {
  const trackRef = useRef(null);
  const pausedUntilRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isTouchingRef = useRef(false);
  const carryRef = useRef(0);

  const {
    products,
    catalogLoading,
    catalogError,
    refreshCatalog,
    navigate,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const getSetWidth = useCallback(() => {
    const el = trackRef.current;
    if (!el || products.length === 0) return 0;
    const first = el.children[0];
    const secondSetFirst = el.children[products.length];
    if (!first || !secondSetFirst) return 0;
    return secondSetFirst.offsetLeft - first.offsetLeft;
  }, [products.length]);

  const wrapBoundaries = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const setWidth = getSetWidth();
    if (setWidth <= 0) return;

    if (el.scrollLeft >= setWidth) {
      el.scrollLeft -= setWidth;
    } else if (el.scrollLeft <= 1 && isTouchingRef.current) {
      el.scrollLeft += setWidth;
    }
  }, [getSetWidth]);

  useEffect(() => {
    if (catalogLoading || products.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    // Gentle smooth horizontal carousel speed (~40px/sec)
    const PX_PER_SECOND = 40;

    const step = (now) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      const el = trackRef.current;
      if (
        el &&
        !isHoveredRef.current &&
        !isTouchingRef.current &&
        now >= pausedUntilRef.current
      ) {
        const setWidth = getSetWidth();
        if (setWidth > 0) {
          carryRef.current += (PX_PER_SECOND * dt) / 1000;
          const wholePx = Math.floor(carryRef.current);
          if (wholePx >= 1) {
            carryRef.current -= wholePx;
            el.scrollLeft += wholePx;
            if (el.scrollLeft >= setWidth) {
              el.scrollLeft -= setWidth;
            }
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [catalogLoading, products.length, getSetWidth]);

  const scrollTrack = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    pausedUntilRef.current = performance.now() + 2500;
    const setWidth = getSetWidth();
    if (dir < 0 && setWidth > 0 && el.scrollLeft < 420) {
      el.scrollLeft += setWidth;
    }
    el.scrollBy({ left: dir * 394, behavior: "smooth" });
  };

  return (
    <section
      id="products-section"
      className="w-full bg-[#f2f9eb] py-12 md:py-20 overflow-hidden"
    >
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-[30px] leading-[38px] md:text-[48px] md:leading-[56px] xl:text-[54px] xl:leading-[62px] font-bold tracking-[-0.4px] text-[#1e1f24] max-w-[680px]">
            Shop According To Your Wellness Need
          </h2>
        </div>
      </div>

      {catalogLoading ? (
        <div className="mt-10 max-w-[1358px] mx-auto px-4 lg:px-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[460px] rounded-[8px] bg-white/80 animate-pulse border border-[#e7e8ec]"
            />
          ))}
        </div>
      ) : catalogError ? (
        <div className="mt-10 max-w-[600px] mx-auto px-4 text-center">
          <p className="text-sm text-[#ef4444] mb-3">{catalogError}</p>
          <button
            type="button"
            onClick={refreshCatalog}
            className="h-10 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
          >
            Retry Loading Products
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 text-center text-sm text-[#62636c]">
          No active products found in catalog.
        </div>
      ) : (
        <div
          className="relative mt-8 md:mt-12"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
        >
          <div
            ref={trackRef}
            onScroll={wrapBoundaries}
            onTouchStart={() => {
              isTouchingRef.current = true;
            }}
            onTouchEnd={() => {
              isTouchingRef.current = false;
              pausedUntilRef.current = performance.now() + 2500;
            }}
            className="flex items-stretch gap-4 md:gap-6 overflow-x-auto no-scrollbar px-4 lg:px-14"
          >
            {[0, 1].map((copyIdx) =>
              products.map((product) => {
                const defaultVariant =
                  product.variants?.find((v) => v.isDefault) || product.variants?.[0];
                return (
                  <ProductCard
                    key={`${copyIdx}-${product.slug}`}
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
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll products left"
            className="flex absolute left-2 lg:left-4 top-1/2 -translate-y-1/2 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/95 border border-[#d8d9e0] shadow-md items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors z-10"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll products right"
            className="flex absolute right-2 lg:right-4 top-1/2 -translate-y-1/2 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/95 border border-[#d8d9e0] shadow-md items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors z-10"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="mt-10 md:mt-12 flex justify-center px-4">
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="inline-flex items-center justify-center h-[48px] md:h-[54px] px-6 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm sm:text-base font-semibold tracking-[-0.4px] whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          <span>See All products |</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
