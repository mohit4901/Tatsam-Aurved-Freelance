import { useRef } from "react";
import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";
import { ArrowRightIcon } from "./Icons";
import EarnCoinsBadge from "./EarnCoinsBadge";

export default function ComboHighlightSection() {
  const trackRef = useRef(null);
  const {
    products,
    catalogLoading,
    navigate,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
  } = useStore();

  const combos = products.filter((p) => p.isCombo && p.isActive !== false);

  if (catalogLoading || combos.length === 0) {
    return null;
  }

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  const scrollTrack = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section
      id="combos-section"
      className="w-full bg-white py-8 md:py-14 border-b border-[#efefef]"
    >
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[22px] leading-[28px] sm:text-[28px] sm:leading-[34px] md:text-[34px] md:leading-[40px] font-bold tracking-[-0.3px] text-[#1e1f24]">
            Bestselling combos
          </h2>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex xl:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                aria-label="Previous combos"
                className="w-8 h-8 rounded-full border border-[#d8d9e0] bg-white text-[#1e1f24] hover:border-[#36851b] hover:text-[#36851b] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                aria-label="Next combos"
                className="w-8 h-8 rounded-full border border-[#d8d9e0] bg-white text-[#1e1f24] hover:border-[#36851b] hover:text-[#36851b] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <a
              href="/categories/combos"
              onClick={(e) => go(e, "/categories/combos")}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#36851b] hover:underline shrink-0"
            >
              <span>View all ({combos.length})</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Mobile 2-row horizontal peek scroll & clean desktop row */}
        <div
          ref={trackRef}
          className="mt-5 grid grid-rows-2 grid-flow-col auto-cols-[164px] sm:auto-cols-[205px] lg:grid-rows-1 lg:grid-flow-row lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-2"
        >
          {combos.map((combo) => {
            const defaultVariant =
              combo.variants?.find((v) => v.isDefault) ||
              combo.variants?.[0] || {
                label: combo.sizeQuantity,
                salePrice: combo.salePrice,
                regularPrice: combo.regularPrice,
              };
            const lineKey = `${combo.slug}__${defaultVariant.label || "default"}`;
            const qty = getProductQty(combo.slug, defaultVariant.label);
            const productHref = `/products/${combo.slug}`;

            const shortTitle = combo.name.split("—")[0].split("(")[0].trim();
            const shortTag = (
              combo.comboHighlight ||
              `Save ₹${Math.max(0, combo.regularPrice - combo.salePrice)}`
            )
              .toLowerCase()
              .replace(/^save\s*/i, "save ")
              .trim();

            const regularNum = Number(combo.regularPrice) || 0;
            const saleNum = Number(combo.salePrice) || 0;
            const discountPct =
              regularNum > saleNum && regularNum > 0
                ? Math.round(((regularNum - saleNum) / regularNum) * 100)
                : Math.round(Number(combo.discountPercentage) || 0);

            return (
              <article key={combo.slug} className="flex flex-col min-w-0">
                {/* Clean Full-Bleed Generated Combo Studio Image Frame */}
                <a
                  href={productHref}
                  onClick={(e) => go(e, productHref)}
                  className="group relative w-full aspect-square rounded-[12px] overflow-hidden bg-[#daf0c6] block"
                >
                  {discountPct > 0 && (
                    <span className="absolute z-10 right-2 top-2 rounded-[5px] bg-[#c8e1aa] text-[#15240e] font-bold text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 tracking-[0.2px] uppercase shadow-xs">
                      {discountPct}% OFF
                    </span>
                  )}
                  <img
                    src={optimizeImageUrl(combo.primaryImage, { width: 520 })}
                    alt={`${combo.name} — Value Combo by Tatsam Ayurved`}
                    width={400}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </a>

                {/* Concise Combo Name */}
                <a
                  href={productHref}
                  onClick={(e) => go(e, productHref)}
                  className="mt-2 text-left text-[13px] sm:text-[15px] font-medium text-[#1e1f24] line-clamp-1 hover:text-[#36851b] transition-colors"
                >
                  {shortTitle}
                </a>

                {/* Price + Strike MRP */}
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[14px] sm:text-[16px] font-bold text-[#1e1f24]">
                    ₹{combo.salePrice}
                  </span>
                  <span className="text-[11px] sm:text-[12px] line-through text-[#80828d]">
                    ₹{combo.regularPrice}
                  </span>
                </div>

                {/* Cream Concern / Savings Pill + Earn Coins Capsule */}
                <div className="mt-1.5 flex flex-col items-start gap-1.5">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#f6f3d6] text-[#1e1f24] text-[10px] sm:text-[11px] font-medium max-w-full">
                    <Check className="w-3 h-3 text-[#36851b] stroke-[2.5] shrink-0" />
                    <span className="truncate">{shortTag}</span>
                  </div>
                  <EarnCoinsBadge amount={saleNum} />
                </div>

                {/* Outlined + Add Button / Stepper */}
                <div className="mt-2.5">
                  {combo.stockQuantity <= 0 ? (
                    <div className="h-9 w-full rounded-[6px] bg-[#eff0f3] text-[#62636c] text-xs font-semibold flex items-center justify-center">
                      Out of Stock
                    </div>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(combo, defaultVariant, 1)}
                      className="h-9 sm:h-10 w-full rounded-[6px] border border-[#2b2e35]/65 bg-white text-[#1e1f24] text-xs sm:text-sm font-semibold hover:bg-[#1e1f24] hover:text-white transition-colors"
                    >
                      + Add
                    </button>
                  ) : (
                    <div className="h-9 sm:h-10 w-full rounded-[6px] border border-[#1e1f24] bg-white px-2.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1e1f24]">
                      <button
                        type="button"
                        onClick={() => decrementQty(lineKey)}
                        aria-label="Decrease quantity"
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#f2f9eb]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        onClick={() => incrementQty(lineKey)}
                        aria-label="Increase quantity"
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#f2f9eb]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
