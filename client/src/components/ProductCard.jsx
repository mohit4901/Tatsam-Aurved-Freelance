import { memo } from "react";
import { Heart, Minus, Plus } from "lucide-react";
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

  return (
    <article
      className={`${
        fluid ? "w-full" : "w-[285px] md:w-[370px] shrink-0 snap-start"
      } bg-white rounded-[8px] border border-[#e7e8ec] p-4 md:p-5 flex flex-col shadow-[0_4px_16px_rgba(30,31,36,0.04)] relative`}
    >
      <button
        type="button"
        onClick={() => onToggleWishlist(product)}
        aria-label="Toggle wishlist"
        className="absolute right-6 top-6 z-10 w-8 h-8 rounded-full bg-white/90 border border-[#e7e8ec] flex items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors"
      >
        <Heart className={`w-4 h-4 ${wishlisted ? "fill-[#ef4444] text-[#ef4444]" : ""}`} />
      </button>

      <button
        type="button"
        onClick={() => onNavigate(`/products/${product.slug}`)}
        className={`${
          fluid ? "h-[230px]" : "h-[235px] md:h-[275px]"
        } w-full rounded-[6px] bg-[#f8faf6] border border-[#efefef] overflow-hidden flex items-center justify-center p-3 group`}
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

      <div className="mt-4 flex-1 flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#36851b]">
          {product.categoryName} • {product.sizeQuantity}
        </span>

        <button
          type="button"
          onClick={() => onNavigate(`/products/${product.slug}`)}
          className="mt-1.5 text-left text-base leading-6 font-bold text-[#1e1f24] line-clamp-2 min-h-[48px] hover:text-[#36851b] transition-colors"
        >
          {product.name}
        </button>

        <p className="mt-1 text-xs text-[#62636c] line-clamp-1">{product.shortDescription}</p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-[#1e1f24]">₹{product.salePrice}</span>
          <span className="text-xs line-through text-[#80828d]">₹{product.regularPrice}</span>
          {product.discountPercentage > 0 && (
            <span className="text-xs font-semibold text-[#36851b]">
              {product.discountPercentage}% Off
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          {product.stockQuantity <= 0 ? (
            <div className="h-12 w-full rounded-[6px] bg-[#eff0f3] text-[#62636c] text-sm font-semibold flex items-center justify-center">
              Out of Stock
            </div>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onAddToCart(product, defaultVariant, 1)}
              className="flex items-center justify-center h-12 md:h-13 w-full px-4 gap-2 rounded-[6px] bg-[#75ba4b] text-white text-sm sm:text-base font-semibold tracking-[-0.2px] whitespace-nowrap hover:opacity-90 transition-opacity"
            >
              <span>Add to cart |</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center justify-between h-12 md:h-13 w-full rounded-[6px] border border-[#d8d9e0] bg-white px-4 text-base font-semibold text-[#1e1f24]">
              <button
                type="button"
                onClick={() => onDecrement(lineKey)}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#f5f5f5]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => onIncrement(lineKey)}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#f5f5f5]"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
});

export default ProductCard;
