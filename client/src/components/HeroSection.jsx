import { useEffect, useState } from "react";
import { BRAND_ASSETS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";
import { optimizeImageUrl } from "../utils/imageUrl";

const HERO_COMBO_BOTTLES = [
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797841/tatsam-ayurved/images/products/allerzen-syrup/primary.webp",
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797855/tatsam-ayurved/images/products/luco-21-syrup/primary.webp",
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797861/tatsam-ayurved/images/products/relex-forte-syrup/primary.webp",
  "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797857/tatsam-ayurved/images/products/purush-ratna-avleh/primary.webp",
];

export default function HeroSection() {
  const { navigate } = useStore();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5500);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="top" className="relative w-full overflow-hidden bg-[#0a2912]">
      {/* Top Hero Slide Showcase */}
      <div className="relative w-full">
        {slide === 0 ? (
          <div className="relative w-full">
            <picture>
              <source media="(max-width: 767px)" srcSet={BRAND_ASSETS.heroMobile} />
              <img
                src={BRAND_ASSETS.heroDesktop}
                alt="100% Ayurvedic — Tatsam Ayurved — Pure, Natural & Trusted Care."
                width={1440}
                height={617}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto block"
              />
            </picture>
            {/* Quick Combo Banner Pill CTA */}
            <button
              type="button"
              onClick={() => navigate("/shop?category=combos")}
              className="hidden sm:inline-flex items-center gap-2 absolute bottom-4 left-6 lg:left-14 h-10 px-4 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-xs lg:text-sm font-bold shadow-lg hover:opacity-95 transition-opacity"
            >
              <span>Combos Starting ₹699 • Save Up to 31%</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* Slide 2: Avimee-Style Combos & Pedestal Promotional Hero Banner */
          <div
            onClick={() => navigate("/shop?category=combos")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") navigate("/shop?category=combos");
            }}
            className="w-full min-h-[210px] sm:min-h-[340px] lg:min-h-[430px] xl:min-h-[520px] bg-gradient-to-r from-[#0c2108] via-[#173c10] to-[#0a1d07] relative overflow-hidden cursor-pointer flex items-center"
          >
            {/* Soft radial emerald spotlight behind products */}
            <div
              aria-hidden="true"
              className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[300px] sm:w-[480px] h-[240px] sm:h-[380px] rounded-full bg-[#68b83d]/25 blur-[55px] pointer-events-none"
            />

            <div className="max-w-[1358px] w-full mx-auto px-4 sm:px-8 lg:px-14 py-6 sm:py-10 grid grid-cols-[1.05fr_1fr] gap-3 sm:gap-8 items-center relative z-10">
              {/* Left Promo Typography (matching Reference Hero Promo Style) */}
              <div className="text-left">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#75ba4b]/25 border border-[#8bd658]/50 text-[#bdf494] text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-2 sm:mb-3">
                  Tatsam Value Combos Live
                </span>
                <h1 className="text-[22px] leading-[28px] sm:text-[38px] sm:leading-[44px] lg:text-[52px] lg:leading-[58px] font-extrabold text-white tracking-[-0.5px]">
                  2-Pack @ <span className="text-[#8be647]">₹699</span>
                  <br />
                  3-in-1 Kit @ <span className="text-[#8be647]">₹949</span>
                </h1>
                <p className="mt-1.5 sm:mt-3 text-[11px] sm:text-sm lg:text-lg text-white/85 font-normal">
                  Up to 31% Off Combined MRP • Pure Ayurvedic Regimens
                </p>
                <span className="mt-3 sm:mt-5 inline-flex items-center gap-1.5 h-8 sm:h-11 px-3.5 sm:px-5 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-[11px] sm:text-sm font-bold shadow-md">
                  <span>Shop Value Combos |</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Right Group Product Showcase on Illuminated Botanical Stone Pedestal */}
              <div className="relative flex flex-col items-center justify-end">
                <div className="relative rounded-[14px] bg-gradient-to-b from-[#cbe9b0] via-[#e4f5d2] to-[#f3faeb] px-3 sm:px-6 pt-3 sm:pt-5 pb-2 sm:pb-3 shadow-[0_14px_34px_rgba(0,0,0,0.45)] border border-[#96d666]/45 flex flex-col items-center">
                  <div className="flex items-end justify-center -space-x-3 sm:-space-x-4 relative z-10">
                    {HERO_COMBO_BOTTLES.map((src, i) => {
                      const heightCls =
                        i === 2
                          ? "h-[95px] sm:h-[185px] lg:h-[235px] z-20"
                          : i === 1 || i === 3
                          ? "h-[80px] sm:h-[155px] lg:h-[200px] z-10"
                          : "h-[68px] sm:h-[130px] lg:h-[168px] z-0 hidden sm:block";
                      return (
                        <img
                          key={src}
                          src={optimizeImageUrl(src, { width: 320 })}
                          alt="Tatsam Ayurved Combo Formulation"
                          className={`${heightCls} w-auto object-contain mix-blend-multiply`}
                        />
                      );
                    })}
                  </div>
                  {/* Sculpted Dark Stone Pedestal Base */}
                  <div
                    aria-hidden="true"
                    className="-mt-1.5 sm:-mt-2.5 w-[94%] max-w-[440px] h-4 sm:h-6 rounded-[100%] bg-gradient-to-b from-[#495244] via-[#252a21] to-[#11150e] border-t border-[#7a8973]/40 shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Slide Switcher Dots */}
        <div className="absolute bottom-2.5 right-4 lg:right-14 z-20 flex items-center gap-1.5">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`Hero slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                slide === idx ? "w-5 bg-[#ffd816]" : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Reference Bottom Slim Lime-Green 3-Step Strip */}
      <div className="w-full bg-[#7ecb38] text-[#14200d] py-1.5 px-3 sm:px-6 text-[10px] sm:text-xs font-semibold flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
        <span>① Pick any remedy or discounted combo</span>
        <span className="hidden sm:inline">•</span>
        <span>② Save up to 31% on Value Packs + Free Shipping &gt; ₹399</span>
        <span className="hidden sm:inline">•</span>
        <span>③ Fast checkout via UPI, Card or COD</span>
      </div>
    </section>
  );
}
