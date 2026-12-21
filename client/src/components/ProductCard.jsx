import { memo } from "react";
import { Heart, Layers, Minus, Plus, Sparkles } from "lucide-react";
import { ArrowRightIcon } from "./Icons";
import { optimizeImageUrl } from "../utils/imageUrl";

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

  return (
    <article
      className={`${
        fluid
          ? "w-full p-2.5 sm:p-4 md:p-5"
          : "w-[285px] md:w-[370px] shrink-0 snap-start p-4 md:p-5"
      } rounded-[8px] flex flex-col relative transition-shadow ${
        isCombo
          ? "bg-gradient-to-b from-[#f4fbe9] via-white to-white border-2 border-[#75ba4b] shadow-[0_8px_24px_rgba(117,186,75,0.14)]"
          : "bg-white border border-[#e7e8ec] shadow-[0_4px_16px_rgba(30,31,36,0.04)]"
      }`}
    >
      {isCombo && (
        <div
          className={`absolute z-10 inline-flex items-center gap-1 rounded-[4px] bg-[#ffd816] text-[#1e1f24] font-bold uppercase tracking-wide shadow-sm ${
            fluid
              ? "left-3.5 top-3.5 sm:left-6 sm:top-6 px-1.5 py-0.5 text-[9px] sm:text-[10px]"
              : "left-6 top-6 px-2 py-0.5 text-[10px]"
          }`}
        >
          <Sparkles className="w-2.5 h-2.5 text-[#36851b]" />
          <span>Combo</span>
        </div>
      )}
      <button
        type="button"
        onClick={() => onToggleWishlist(product)}
        aria-label="Toggle wishlist"
        className={`absolute z-10 rounded-full bg-white/90 border border-[#e7e8ec] flex items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors ${
          fluid
            ? "right-3.5 top-3.5 sm:right-6 sm:top-6 w-7 h-7 sm:w-8 sm:h-8"
            : "right-6 top-6 w-8 h-8"
        }`}
      >
        <Heart
          className={`${
            fluid ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-4 h-4"
          } ${wishlisted ? "fill-[#ef4444] text-[#ef4444]" : ""}`}
        />
      </button>

      <button
        type="button"
        onClick={() => onNavigate(`/products/${product.slug}`)}
        className={`${
          fluid ? "h-[155px] sm:h-[225px] md:h-[245px] p-2 sm:p-3" : "h-[235px] md:h-[275px] p-3"
        } w-full rounded-[6px] bg-[#f8faf6] border border-[#efefef] overflow-hidden flex items-center justify-center group`}
      >
        <img
          src={optimizeImageUrl(product.primaryImage, { width: 640 })}
          alt={product.name}
          width={320}
          height={275}
          loading="lazy"
          decoding="async"
          className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
        />
      </button>

      <div className={`${fluid ? "mt-2.5 sm:mt-4" : "mt-4"} flex-1 flex flex-col min-w-0`}>
        <span
          className={`${
            fluid ? "text-[10px] sm:text-[11px] truncate" : "text-[11px]"
          } font-semibold uppercase tracking-wider text-[#36851b]`}
        >
          {product.categoryName} • {product.sizeQuantity}
        </span>

        <button
          type="button"
          onClick={() => onNavigate(`/products/${product.slug}`)}
          className={`${
            fluid
              ? "mt-1 text-[13px] leading-[18px] sm:text-base sm:leading-6 min-h-[36px] sm:min-h-[48px]"
              : "mt-1.5 text-base leading-6 min-h-[48px]"
          } text-left font-bold text-[#1e1f24] line-clamp-2 hover:text-[#36851b] transition-colors`}
        >
          {product.name}
        </button>

        <p
          className={`${
            fluid ? "hidden sm:block" : ""
          } mt-1 text-xs text-[#62636c] line-clamp-1`}
        >
          {product.shortDescription}
        </p>

        {isCombo && (
          <div className="mt-1.5 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-[#36851b] bg-[#f2f9eb] border border-[#75ba4b]/30 rounded px-2 py-1 w-fit max-w-full">
            <Layers className="w-3 h-3 shrink-0" />
            <span className="truncate">
              {product.comboHighlight ||
                (product.comboItems?.length
                  ? `Includes ${product.comboItems.length} products`
                  : "Value Combo Pack")}
            </span>
          </div>
        )}

        <div
          className={`${
            fluid ? "mt-2 sm:mt-3 gap-1.5 sm:gap-2" : "mt-3 gap-2"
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
          {product.discountPercentage > 0 && (
            <span
              className={`${
                fluid ? "text-[11px] sm:text-xs" : "text-xs"
              } font-semibold text-[#36851b]`}
            >
              {product.discountPercentage}% Off
            </span>
          )}
        </div>

        <div className={`mt-auto ${fluid ? "pt-2.5 sm:pt-4" : "pt-4"}`}>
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
