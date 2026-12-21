import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";
import ProductCard from "./ProductCard";

export default function ProductCarouselSection() {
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

  // Keep track well within mobile GPU max texture width (<10,000px) so infinite rotation never stalls
  const carouselProducts = products.slice(0, 14);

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
      ) : carouselProducts.length === 0 ? (
        <div className="mt-10 text-center text-sm text-[#62636c]">
          No active products found in catalog.
        </div>
      ) : (
        <div className="mt-8 md:mt-12 w-full overflow-hidden">
          <div key={carouselProducts.length} className="animate-products-marquee items-stretch">
            {[0, 1].map((copyIdx) =>
              carouselProducts.map((product) => {
                const defaultVariant =
                  product.variants?.find((v) => v.isDefault) || product.variants?.[0];
                return (
                  <div
                    key={`${copyIdx}-${product.slug}`}
                    className="pr-4 md:pr-6 flex items-stretch shrink-0"
                  >
                    <ProductCard
                      product={product}
                      qty={getProductQty(product.slug, defaultVariant?.label)}
                      wishlisted={isWishlisted(product._id || product.slug)}
                      onNavigate={navigate}
                      onAddToCart={addToCart}
                      onIncrement={incrementQty}
                      onDecrement={decrementQty}
                      onToggleWishlist={toggleWishlist}
                    />
                  </div>
                );
              })
            )}
          </div>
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
