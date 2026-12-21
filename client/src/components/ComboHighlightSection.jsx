import { Layers, Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";
import ProductCard from "./ProductCard";

export default function ComboHighlightSection() {
  const {
    products,
    catalogLoading,
    navigate,
    addToCart,
    incrementQty,
    decrementQty,
    getProductQty,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const combos = products.filter((p) => p.isCombo && p.isActive !== false);

  if (catalogLoading || combos.length === 0) {
    return null;
  }

  return (
    <section
      id="combos-section"
      className="w-full bg-white py-12 md:py-16 border-y border-[#e7e8ec]"
    >
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffce9] border border-[#ffd816] text-[#1e1f24] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#36851b]" />
              <span>Best Value Combo Packs</span>
            </span>
            <h2 className="mt-2.5 text-[28px] leading-[36px] md:text-[42px] md:leading-[50px] font-bold tracking-[-0.4px] text-[#1e1f24]">
              Complete Regimen Combos
            </h2>
            <p className="mt-1.5 text-sm md:text-base text-[#515151] max-w-[620px]">
              Multi-step Ayurvedic kits pairing complementary formulations at up to 31% off combined MRP.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/shop?category=combos")}
            className="inline-flex items-center justify-center h-11 px-5 gap-2 rounded-[4px] bg-[#1e1f24] text-white text-sm font-semibold hover:bg-[#36851b] transition-colors shrink-0 w-fit"
          >
            <Layers className="w-4 h-4" />
            <span>Explore All Combos</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          {combos.slice(0, 4).map((combo) => {
            const defaultVariant =
              combo.variants?.find((v) => v.isDefault) || combo.variants?.[0];
            return (
              <ProductCard
                key={combo.slug}
                product={combo}
                fluid
                qty={getProductQty(combo.slug, defaultVariant?.label)}
                wishlisted={isWishlisted(combo._id || combo.slug)}
                onNavigate={navigate}
                onAddToCart={addToCart}
                onIncrement={incrementQty}
                onDecrement={decrementQty}
                onToggleWishlist={toggleWishlist}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
