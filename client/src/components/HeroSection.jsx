import { useEffect, useState } from "react";
import { BRAND_ASSETS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";

export default function HeroSection() {
  const { navigate } = useStore();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5500);
    return () => clearInterval(id);
  }, []);

  const handleLinkClick = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <section id="top" className="relative w-full overflow-hidden bg-[#0a2912]">
      {/* Fixed 1493:640 aspect frame so Banner 1 and Banner 2 render identically in height */}
      <div className="relative w-full aspect-[1493/640] overflow-hidden">
        <div
          className="flex w-[200%] h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: slide === 0 ? "translate3d(0%, 0, 0)" : "translate3d(-50%, 0, 0)",
          }}
        >
          {/* Banner 1: Main Brand Hero */}
          <a
            href="/shop"
            onClick={(e) => handleLinkClick(e, "/shop")}
            className="block w-1/2 h-full shrink-0"
            aria-label="100% Ayurvedic — Tatsam Ayurveda — Pure, Natural & Trusted Care"
          >
            <img
              src={BRAND_ASSETS.heroBanner1}
              alt="100% Ayurvedic — Tatsam Ayurveda — Ayurvedic Formulation, Natural Ingredients, Trusted Quality"
              width={1915}
              height={821}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </a>

          {/* Banner 2: Tatsam Value Combos Hero */}
          <a
            href="/categories/combos"
            onClick={(e) => handleLinkClick(e, "/categories/combos")}
            className="block w-1/2 h-full shrink-0"
            aria-label="Tatsam Value Combos — 2-Pack @ ₹699, 3-in-1 Kit @ ₹949"
          >
            <img
              src={BRAND_ASSETS.heroBanner2}
              alt="Tatsam Value Combos — 2-Pack @ ₹699, 3-in-1 Kit @ ₹949 — Up to 31% Off Combined MRP"
              width={1881}
              height={836}
              decoding="async"
              className="w-full h-full object-cover block"
            />
          </a>
        </div>

        {/* Slide Switcher Dots */}
        <div className="absolute bottom-2 sm:bottom-3 right-3 sm:right-6 lg:right-14 z-20 flex items-center gap-1.5">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSlide(idx)}
              aria-label={`Hero banner ${idx + 1}`}
              className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                slide === idx ? "w-5 bg-[#ffd816]" : "w-2 bg-white/55 hover:bg-white/85"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Slim Lime-Green 3-Step Strip */}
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
