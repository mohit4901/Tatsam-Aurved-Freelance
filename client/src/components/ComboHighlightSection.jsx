import { Check, Minus, Plus } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";
import { ArrowRightIcon } from "./Icons";

function LeafCorner({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M8 54C12 30 28 14 54 10C48 34 32 48 8 54Z"
        fill="#4f9929"
        fillOpacity="0.28"
      />
      <path
        d="M12 50C26 36 38 24 50 14"
        stroke="#36851b"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    </svg>
  );
}

// Product slugs that already have a pure white-background multi-bottle studio combo image
const CLEAN_STUDIO_COMBO_SLUGS = new Set([
  "luco-21-womens-wellness-combo",
  "healthy-heart-cardex-combo",
  "purush-ratna-vitality-combo",
  "allerzen-capsule-cream-duo",
]);

function getPromoBadgeText(combo) {
  const itemCount = combo.comboItems?.length || 2;
  return `BUY ${itemCount} @ ₹${combo.salePrice}/-`;
}

export default function ComboHighlightSection() {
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

          <button
            type="button"
            onClick={() => navigate("/shop?category=combos")}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#36851b] hover:underline shrink-0"
          >
            <span>View all ({combos.length})</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile 2-row horizontal peek scroll (matches reference layout) & responsive grid on tablet/desktop */}
        <div className="mt-5 grid grid-rows-2 grid-flow-col auto-cols-[158px] sm:auto-cols-[205px] lg:grid-rows-1 lg:grid-flow-row lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2">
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

            const hasCompositeGroupPhoto = CLEAN_STUDIO_COMBO_SLUGS.has(combo.slug);
            const itemBottles = (combo.comboItems || []).filter((i) => i.primaryImage).slice(0, 3);
            const shortTitle = combo.name.split("—")[0].split("(")[0].trim();
            const shortTag = (
              combo.comboHighlight ||
              `Save ₹${Math.max(0, combo.regularPrice - combo.salePrice)}`
            )
              .toLowerCase()
              .replace(/^save\s*/i, "save ")
              .trim();

            return (
              <article key={combo.slug} className="flex flex-col min-w-0">
                {/* Green Botanical Gradient + Stone Pedestal Image Frame */}
                <button
                  type="button"
                  onClick={() => navigate(`/products/${combo.slug}`)}
                  className="group relative w-full aspect-[1/1.05] rounded-[12px] bg-gradient-to-b from-[#bfe4a1] via-[#def2cb] to-[#f4faec] overflow-hidden pt-2.5 px-2 pb-2 flex flex-col items-center justify-between text-center border border-[#d6ebc4]"
                >
                  <LeafCorner className="w-11 h-11 absolute -top-2 -left-2 -rotate-12" />
                  <LeafCorner className="w-11 h-11 absolute -top-2 -right-2 rotate-90 scale-x-[-1]" />

                  <span className="relative z-10 text-[12px] sm:text-[14px] font-extrabold tracking-tight text-[#121e0f] leading-none">
                    {getPromoBadgeText(combo)}
                  </span>

                  {/* Centered Bottles on Dark Stone Pedestal */}
                  <div className="relative w-full flex-1 flex flex-col items-center justify-end mt-1">
                    {hasCompositeGroupPhoto || itemBottles.length === 0 ? (
                      <img
                        src={optimizeImageUrl(combo.primaryImage, { width: 420 })}
                        alt={combo.name}
                        loading="lazy"
                        decoding="async"
                        className="relative z-10 max-h-[82%] max-w-[92%] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="relative z-10 flex items-end justify-center -space-x-3 w-full max-h-[82%]">
                        {itemBottles.map((it, bIdx) => (
                          <img
                            key={`${combo.slug}-b-${bIdx}`}
                            src={optimizeImageUrl(it.primaryImage, { width: 280 })}
                            alt={it.name}
                            loading="lazy"
                            decoding="async"
                            className={`object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 ${
                              itemBottles.length === 3 && bIdx === 1
                                ? "h-[92px] sm:h-[118px] z-20"
                                : "h-[78px] sm:h-[100px] z-10"
                            } w-auto max-w-[46%]`}
                          />
                        ))}
                      </div>
                    )}
                    {/* Dark Slate Stone Pedestal Slab */}
                    <div
                      aria-hidden="true"
                      className="-mt-1.5 w-[86%] h-3 sm:h-4 rounded-[100%] bg-gradient-to-b from-[#4a5146] via-[#282d24] to-[#131610] shadow-[0_6px_12px_rgba(0,0,0,0.3)]"
                    />
                  </div>
                </button>

                {/* Concise Combo Name */}
                <button
                  type="button"
                  onClick={() => navigate(`/products/${combo.slug}`)}
                  className="mt-2 text-left text-[13px] sm:text-[15px] font-medium text-[#1e1f24] line-clamp-1 hover:text-[#36851b] transition-colors"
                >
                  {shortTitle}
                </button>

                {/* Price + Strike MRP */}
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[14px] sm:text-[16px] font-bold text-[#1e1f24]">
                    ₹{combo.salePrice}
                  </span>
                  <span className="text-[11px] sm:text-[12px] line-through text-[#80828d]">
                    ₹{combo.regularPrice}
                  </span>
                </div>

                {/* Cream Concern / Savings Pill */}
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#f6f3d6] text-[#1e1f24] text-[10px] sm:text-[11px] font-medium w-fit max-w-full">
                  <Check className="w-3 h-3 text-[#36851b] stroke-[2.5] shrink-0" />
                  <span className="truncate">{shortTag}</span>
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
