import { useRef } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { PRODUCTS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon, StarRatingIcon, VerifiedBadgeIcon } from "./Icons";

export default function ProductCarouselSection() {
  const trackRef = useRef(null);
  const { addToCart, incrementQty, decrementQty, getItemQty, openProduct } =
    useStore();

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir * 394,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="products-section"
      className="w-full bg-[#f2f9eb] py-12 md:py-20 overflow-hidden"
    >
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-[30px] leading-[38px] md:text-[48px] md:leading-[56px] xl:text-[54px] xl:leading-[62px] font-bold tracking-[-0.4px] text-[#1e1f24] max-w-[680px]">
            Shop Pure Ayurvedic Remedies
          </h2>
        </div>
      </div>

      {/* Horizontal Scroll-Snap Carousel with Identical Card Heights */}
      <div className="relative mt-8 md:mt-12">
        <div
          ref={trackRef}
          className="flex items-stretch gap-4 md:gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-4 lg:px-14"
        >
          {PRODUCTS.map((product) => {
            const qty = getItemQty(product.id);
            return (
              <article
                key={product.id}
                className="w-[285px] md:w-[370px] shrink-0 snap-start bg-white rounded-[8px] border border-[#e7e8ec] p-4 md:p-5 flex flex-col shadow-[0_4px_16px_rgba(30,31,36,0.04)]"
              >
                {/* Fixed-Height Clean Product Frame */}
                <button
                  type="button"
                  onClick={() => openProduct(product.id)}
                  className="h-[235px] md:h-[275px] w-full rounded-[6px] bg-[#f8faf6] border border-[#efefef] overflow-hidden flex items-center justify-center p-3 group"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </button>

                {/* Details */}
                <div className="mt-4 flex-1 flex flex-col">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#36851b]">
                    {product.category} • {product.size}
                  </span>

                  <button
                    type="button"
                    onClick={() => openProduct(product.id)}
                    className="mt-1.5 text-left text-base leading-6 font-bold text-[#1e1f24] line-clamp-2 min-h-[48px] hover:text-[#36851b] transition-colors"
                  >
                    {product.title}
                  </button>

                  <p className="mt-1 text-xs text-[#62636c] truncate">
                    {product.subtitle}
                  </p>

                  {/* Price + MRP + Discount */}
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-[#1e1f24]">
                      ₹{product.price}
                    </span>
                    <span className="text-xs line-through text-[#80828d]">
                      ₹{product.mrp}
                    </span>
                    <span className="text-xs font-semibold text-[#36851b]">
                      {product.discount} Off
                    </span>
                  </div>

                  {/* Reviews + Verified */}
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#62636c]">
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <StarRatingIcon key={s} className="w-3.5 h-3.5" />
                      ))}
                    </div>
                    <span>({product.reviews})</span>
                    <VerifiedBadgeIcon className="w-3.5 h-3.5 ml-1" />
                    <span className="text-[#1e1f24] font-medium">Verified</span>
                  </div>

                  {/* Add to Cart / Stepper pinned cleanly to bottom */}
                  <div className="mt-auto pt-4">
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="flex items-center justify-center h-12 md:h-13 w-full px-4 gap-2 rounded-[6px] bg-[#75ba4b] text-white text-sm sm:text-base font-semibold tracking-[-0.2px] whitespace-nowrap hover:opacity-90 transition-opacity"
                      >
                        <span>Add to cart |</span>
                        <ArrowRightIcon className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="flex items-center justify-between h-12 md:h-13 w-full rounded-[6px] border border-[#d8d9e0] bg-white px-4 text-base font-semibold text-[#1e1f24]">
                        <button
                          type="button"
                          onClick={() => decrementQty(product.id)}
                          className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#f5f5f5]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() => incrementQty(product.id)}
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
          })}
        </div>

        {/* Desktop Prev / Next Floating Controls */}
        <button
          type="button"
          onClick={() => scrollTrack(-1)}
          aria-label="Scroll products left"
          className="hidden lg:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#d8d9e0] shadow-md items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollTrack(1)}
          aria-label="Scroll products right"
          className="hidden lg:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#d8d9e0] shadow-md items-center justify-center text-[#1e1f24] hover:border-[#75ba4b] transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Yellow CTA */}
      <div className="mt-10 md:mt-12 flex justify-center px-4">
        <button
          type="button"
          onClick={() => scrollTrack(1)}
          className="inline-flex items-center justify-center h-[48px] md:h-[54px] px-6 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm sm:text-base font-semibold tracking-[-0.4px] whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          <span>See All products |</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
