import { memo } from "react";
import { Check, Coins, Heart, Minus, Plus, Sparkles } from "lucide-react";
import { ArrowRightIcon } from "./Icons";
import { optimizeImageUrl } from "../utils/imageUrl";
import { calculateCoinsEarned } from "../utils/coins";

const CONCERN_BY_SLUG = {
  "liv-pure-ds-syrup": "liver-detox-care",
  "gastro-syrup": "digestion-acidity-relief",
  "allerzen-syrup": "skin-allergy-relief",
  "allerzen-capsule": "blood-purifying-skin",
  "allerzen-cream": "itching-rashes-soothing",
  "immuno-plus-syrup": "immunity-daily-energy",
  "relex-forte-syrup": "heart-care-circulation",
  "cardex-forte-syrup": "cardiovascular-support",
  "cardex-forte-tea": "herbal-heart-tonic-tea",
  "swarn-shakti-bhasam": "vitality-rejuvenation",
  "luco-21-syrup": "womens-wellness-balance",
  "luco-21-powder": "womens-balance-churna",
  "luco-21-tablet": "womens-daily-care",
  "purushottam-pak": "strength-stamina-tonic",
  "purush-ratna-avleh": "strength-stamina-vitality",
  "purush-ratna-capsule": "endurance-vitality",
  "purush-ratna-tablet": "daily-energy-strength",
  "purush-ratna-oil": "topical-herbal-massage",
  "shudh-shilajit-gold": "pure-shilajit-stamina",
};

function getProductPurposeTag(product) {
  if (product.isCombo && product.comboHighlight) {
    return product.comboHighlight.toLowerCase();
  }
  if (CONCERN_BY_SLUG[product.slug]) {
    return CONCERN_BY_SLUG[product.slug];
  }
  if (product.categoryName) {
    return product.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  return "ayurvedic-wellness";
}

const ProductCard = memo(function ProductCard({
  product,
  qty,
  wishlisted,
  onNavigate,
  onAddToCart,
  onIncrement,
  onDecrement,
  onToggleWishlist,
  fluid = false,
}) {
  const defaultVariant =
    product.variants?.find((v) => v.isDefault) ||
    product.variants?.[0] || {
      label: product.sizeQuantity,
      salePrice: product.salePrice,
      regularPrice: product.regularPrice,
    };
  const lineKey = `${product.slug}__${defaultVariant.label || "default"}`;
  const isCombo = Boolean(product.isCombo || product.categorySlug === "combos");
  const purposeTag = getProductPurposeTag(product);
  const productHref = `/products/${product.slug}`;
  const regularNum = Number(product.regularPrice) || 0;
  const saleNum = Number(product.salePrice) || 0;
  const discountPct =
    regularNum > saleNum && regularNum > 0
      ? Math.round(((regularNum - saleNum) / regularNum) * 100)
      : Math.round(Number(product.discountPercentage) || 0);

  const handleLinkNav = (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigate(productHref);
    }
  };

  return (
    <article
      className={`${
        fluid
          ? "w-full p-3 sm:p-4 md:p-5"
          : "w-[285px] md:w-[370px] shrink-0 snap-start p-4 md:p-5"
      } bg-white rounded-[8px] border border-[#e7e8ec] flex flex-col shadow-[0_4px_16px_rgba(30,31,36,0.04)] relative`}
    >
      <div className="relative w-full">
        {isCombo && (
          <div
            className={`absolute z-10 inline-flex items-center gap-1 rounded-[4px] bg-[#ffd816] text-[#1e1f24] font-bold uppercase tracking-wide ${
              fluid
                ? "left-1.5 top-1.5 sm:left-2 sm:top-2 px-1.5 py-0.5 text-[9px] sm:text-[10px]"
                : "left-2 top-2 px-2 py-0.5 text-[10px]"
            }`}
          >
            <Sparkles className="w-2.5 h-2.5 text-[#36851b]" />
            <span>Combo</span>
          </div>
        )}
        {discountPct > 0 && (
          <span
            className={`absolute z-10 right-1.5 top-1.5 sm:right-2 sm:top-2 rounded-[5px] bg-[#c8e1aa] text-[#15240e] font-bold tracking-[0.2px] uppercase shadow-xs ${
              fluid
                ? "px-1.5 py-0.5 text-[10px] sm:px-2 sm:text-[11px]"
                : "px-2 py-0.5 text-[11px]"
            }`}
          >
            {discountPct}% OFF
          </span>
        )}
        <button
          type="button"
          onClick={() => onToggleWishlist(product)}
          aria-label="Toggle wishlist"
          className={`absolute z-10 bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 rounded-full bg-white/90 border border-[#e7e8ec] flex items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors shadow-xs ${
            fluid
              ? "w-7 h-7 sm:w-8 sm:h-8"
              : "w-8 h-8"
          }`}
        >
          <Heart
            className={`${
              fluid ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-4 h-4"
            } ${wishlisted ? "fill-[#ef4444] text-[#ef4444]" : ""}`}
          />
        </button>

        <a
          href={productHref}
          onClick={handleLinkNav}
          className={`${
            fluid ? "h-[155px] sm:h-[225px] md:h-[245px]" : "h-[235px] md:h-[275px]"
          } ${
            isCombo ? "p-0 bg-[#daf0c6]" : fluid ? "p-2 sm:p-3 bg-[#f8faf6]" : "p-3 bg-[#f8faf6]"
          } w-full rounded-[6px] border border-[#efefef] overflow-hidden flex items-center justify-center group`}
        >
          <img
            src={optimizeImageUrl(product.primaryImage, { width: 640 })}
            alt={`${product.name} — ${product.categoryName} by Tatsam Ayurved`}
            width={320}
            height={275}
            loading="lazy"
            decoding="async"
            className={
              isCombo
                ? "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                : "max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
            }
          />
        </a>
      </div>

      <div className={`${fluid ? "mt-3 sm:mt-4" : "mt-4"} flex-1 flex flex-col min-w-0`}>
        <span
          className={`${
            fluid ? "text-[10px] sm:text-[11px] truncate" : "text-[11px]"
          } font-semibold uppercase tracking-wider text-[#36851b]`}
        >
          {product.categoryName} • {product.sizeQuantity}
        </span>

        <a
          href={productHref}
          onClick={handleLinkNav}
          className={`${
            fluid
              ? "mt-1.5 text-[13px] leading-[18px] sm:text-base sm:leading-6 min-h-[36px] sm:min-h-[48px]"
              : "mt-1.5 text-base leading-6 min-h-[48px]"
          } text-left font-bold text-[#1e1f24] line-clamp-2 hover:text-[#36851b] transition-colors block`}
        >
          {product.name}
        </a>

        <p
          className={`${
            fluid ? "hidden sm:block" : ""
          } mt-1.5 text-xs text-[#62636c] line-clamp-1`}
        >
          {product.shortDescription}
        </p>

        <div
          className={`${
            fluid ? "mt-2.5 sm:mt-3.5 gap-1.5 sm:gap-2" : "mt-3 gap-2"
          } flex flex-wrap items-baseline`}
        >
          <span
            className={`${
              fluid ? "text-sm sm:text-lg" : "text-lg"
            } font-bold text-[#1e1f24]`}
          >
            ₹{product.salePrice}
          </span>
          <span
            className={`${
              fluid ? "text-[11px] sm:text-xs" : "text-xs"
            } line-through text-[#80828d]`}
          >
            ₹{product.regularPrice}
          </span>
        </div>

        {/* Cream-Yellow Product Purpose / Benefit Pill + Earn Coins Pill */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#f6f3d6] text-[#1e1f24] text-[10px] sm:text-[11px] font-medium max-w-full">
            <Check className="w-3 h-3 text-[#36851b] stroke-[2.5] shrink-0" />
            <span className="truncate">{purposeTag}</span>
          </div>
          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] bg-[#fef7e0] border border-[#f5dfa0] text-[#7c5200] text-[10px] font-semibold shrink-0">
            <Coins className="w-3 h-3 text-[#d99100] shrink-0" />
            <span>+{calculateCoinsEarned(saleNum)} coins</span>
          </div>
        </div>

        <div className={`mt-auto ${fluid ? "pt-3.5 sm:pt-4" : "pt-4"}`}>
          {product.stockQuantity <= 0 ? (
            <div
              className={`${
                fluid ? "h-9 sm:h-12 text-xs sm:text-sm" : "h-12 text-sm"
              } w-full rounded-[6px] bg-[#eff0f3] text-[#62636c] font-semibold flex items-center justify-center`}
            >
              Out of Stock
            </div>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onAddToCart(product, defaultVariant, 1)}
              className={`flex items-center justify-center w-full rounded-[6px] bg-[#75ba4b] text-white font-semibold tracking-[-0.2px] whitespace-nowrap hover:opacity-90 transition-opacity ${
                fluid
                  ? "h-9 sm:h-12 px-2 sm:px-4 gap-1.5 sm:gap-2 text-xs sm:text-base"
                  : "h-12 md:h-13 px-4 gap-2 text-sm sm:text-base"
              }`}
            >
              <span>Add to cart |</span>
              <ArrowRightIcon className={fluid ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-4 h-4"} />
            </button>
          ) : (
            <div
              className={`flex items-center justify-between w-full rounded-[6px] border border-[#d8d9e0] bg-white font-semibold text-[#1e1f24] ${
                fluid ? "h-9 sm:h-12 px-2.5 sm:px-4 text-sm sm:text-base" : "h-12 md:h-13 px-4 text-base"
              }`}
            >
              <button
                type="button"
                onClick={() => onDecrement(lineKey)}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded hover:bg-[#f5f5f5]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => onIncrement(lineKey)}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded hover:bg-[#f5f5f5]"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
});

export default ProductCard;
