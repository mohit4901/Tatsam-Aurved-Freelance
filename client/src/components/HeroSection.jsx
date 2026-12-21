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
      {/* Fixed 1493:640 Aspect Ratio Hero Slider so both slides match exact height */}
      <div className="relative w-full aspect-[1493/640] overflow-hidden">
        <div
          className="flex w-[200%] h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: slide === 0 ? "translate3d(0%, 0, 0)" : "translate3d(-50%, 0, 0)",
          }}
        >
          {/* Slide 1: Tatsam Primary Brand Hero Banner */}
          <div className="relative w-1/2 h-full shrink-0">
            <picture className="block w-full h-full">
              <source media="(max-width: 767px)" srcSet={BRAND_ASSETS.heroMobile} />
              <img
                src={BRAND_ASSETS.heroDesktop}
                alt="100% Ayurvedic — Tatsam Ayurved — Pure, Natural & Trusted Care."
                width={1493}
                height={640}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover block"
              />
            </picture>
            <button
              type="button"
              onClick={() => navigate("/shop?category=combos")}
              className="hidden sm:inline-flex items-center gap-2 absolute bottom-4 left-6 lg:left-14 h-9 lg:h-10 px-4 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-xs lg:text-sm font-bold shadow-lg hover:opacity-95 transition-opacity"
            >
              <span>Combos Starting ₹699 • Save Up to 31%</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Slide 2: Combos & Pedestal Promotional Banner (exact same 1493:640 ratio) */}
          <div
            onClick={() => navigate("/shop?category=combos")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") navigate("/shop?category=combos");
            }}
            className="w-1/2 h-full shrink-0 bg-gradient-to-r from-[#0c2108] via-[#173c10] to-[#0a1d07] relative overflow-hidden cursor-pointer flex items-center"
          >
            {/* Soft radial emerald spotlight behind products */}
            <div
              aria-hidden="true"
              className="absolute right-[8%] top-1/2 -translate-y-1/2 w-[220px] sm:w-[440px] h-[150px] sm:h-[340px] rounded-full bg-[#68b83d]/25 blur-[50px] pointer-events-none"
            />

            <div className="max-w-[1358px] w-full mx-auto px-3.5 sm:px-8 lg:px-14 py-2 sm:py-6 grid grid-cols-[1.15fr_0.85fr] sm:grid-cols-[1.05fr_1fr] gap-2 sm:gap-8 items-center relative z-10">
              {/* Left Promo Typography */}
              <div className="text-left">
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#75ba4b]/25 border border-[#8bd658]/50 text-[#bdf494] text-[9px] sm:text-xs font-semibold uppercase tracking-wider mb-1 sm:mb-3">
                  Tatsam Value Combos
                </span>
                <h1 className="text-[17px] leading-[21px] sm:text-[34px] sm:leading-[40px] lg:text-[50px] lg:leading-[56px] font-extrabold text-white tracking-[-0.4px]">
                  2-Pack @ <span className="text-[#8be647]">₹699</span>
                  <br />
                  3-in-1 Kit @ <span className="text-[#8be647]">₹949</span>
                </h1>
                <p className="mt-1 sm:mt-2.5 text-[10px] sm:text-sm lg:text-lg text-white/85 font-normal line-clamp-1">
                  Up to 31% Off Combined MRP • Pure Ayurvedic Regimens
                </p>
                <span className="mt-2 sm:mt-4 inline-flex items-center gap-1.5 h-6 sm:h-10 lg:h-11 px-2.5 sm:px-5 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-[10px] sm:text-sm font-bold shadow-md">
                  <span>Shop Value Combos |</span>
                  <ArrowRightIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
              </div>

              {/* Right Group Product Showcase on Illuminated Botanical Stone Pedestal */}
              <div className="relative flex flex-col items-center justify-center">
                <div className="relative rounded-[10px] sm:rounded-[14px] bg-gradient-to-b from-[#cbe9b0] via-[#e4f5d2] to-[#f3faeb] px-2 sm:px-6 pt-2 sm:pt-4 pb-1.5 sm:pb-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)] border border-[#96d666]/45 flex flex-col items-center">
                  <div className="flex items-end justify-center -space-x-2.5 sm:-space-x-4 relative z-10">
                    {HERO_COMBO_BOTTLES.map((src, i) => {
                      const heightCls =
                        i === 2
                          ? "h-[62px] sm:h-[140px] lg:h-[205px] xl:h-[235px] z-20"
                          : i === 1 || i === 3
                          ? "h-[52px] sm:h-[120px] lg:h-[175px] xl:h-[200px] z-10"
                          : "h-[95px] lg:h-[145px] xl:h-[168px] z-0 hidden sm:block";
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
                  <div
                    aria-hidden="true"
                    className="-mt-1 sm:-mt-2 w-[92%] max-w-[440px] h-2.5 sm:h-5 rounded-[100%] bg-gradient-to-b from-[#495244] via-[#252a21] to-[#11150e] border-t border-[#7a8973]/40 shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide Switcher Dots */}
        <div className="absolute bottom-2 sm:bottom-3 right-3 sm:right-6 lg:right-14 z-20 flex items-center gap-1.5">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`Hero slide ${idx + 1}`}
              className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                slide === idx ? "w-5 bg-[#ffd816]" : "w-2 bg-white/55 hover:bg-white/85"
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
