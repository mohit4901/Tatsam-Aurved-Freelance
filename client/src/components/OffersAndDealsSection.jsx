import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";
import { ArrowRightIcon } from "./Icons";

const DEAL_CARDS = [
  {
    id: "allerzen-kit",
    badge: "Tatsam Value Offer",
    eyebrow: "COMPLETE 3-STEP SKIN KIT",
    headline: "SAVE ₹2,100",
    subtext: "Syrup + 60 Capsules + Cream",
    ctaBar: "SHOP SKIN KIT @ ₹2,399",
    href: "/products/allerzen-complete-skin-combo",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798367835/tatsam-ayurved/images/combos/allerzen-complete-skin-combo-clean.jpg",
    barBg: "bg-[#225824]",
  },
  {
    id: "cardex-combo",
    badge: "Heart Wellness Combo",
    eyebrow: "CARDEX FORTE SYRUP + TEA",
    headline: "SAVE ₹1,900",
    subtext: "Syrup 500 ml + Herbal Tea",
    ctaBar: "SHOP HEART COMBO @ ₹1,899",
    href: "/products/healthy-heart-cardex-combo",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798367837/tatsam-ayurved/images/combos/healthy-heart-cardex-combo-clean.jpg",
    barBg: "bg-[#2e6b21]",
  },
  {
    id: "luco-trio",
    badge: "Women's Wellness Deal",
    eyebrow: "LUCO-21 3-IN-1 REGIMEN",
    headline: "SAVE ₹2,599",
    subtext: "Syrup + Powder + Tablet Trio",
    ctaBar: "EXPLORE WOMEN'S TRIO @ ₹2,200",
    href: "/products/luco-21-womens-wellness-combo",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798367838/tatsam-ayurved/images/combos/luco-21-womens-wellness-combo-clean.jpg",
    barBg: "bg-[#365f1b]",
  },
  {
    id: "vitality-kit",
    badge: "Strength & Stamina Kit",
    eyebrow: "PURUSH RATNA 4-ITEM PACK",
    headline: "SAVE ₹3,700",
    subtext: "Avleh + Cap + Tab + Oil",
    ctaBar: "SHOP VITALITY PACK @ ₹6,199",
    href: "/products/purush-ratna-vitality-combo",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798367839/tatsam-ayurved/images/combos/purush-ratna-vitality-combo-clean.jpg",
    barBg: "bg-[#1a4314]",
  },
];

export default function OffersAndDealsSection() {
  const { navigate } = useStore();
  const trackRef = useRef(null);

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  const scrollTrack = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.85));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section
      id="offers-deals"
      className="w-full bg-white py-9 md:py-14 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="hidden sm:block w-[76px]" aria-hidden="true" />
          <h2 className="text-[24px] leading-[30px] sm:text-[32px] sm:leading-[40px] font-bold tracking-[-0.3px] text-[#1e1f24] text-center flex-1">
            Our{" "}
            <span className="font-serif italic font-semibold text-[#2e6b21]">
              Offers
            </span>{" "}
            and{" "}
            <span className="font-serif italic font-semibold text-[#2e6b21]">
              Deals
            </span>
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll offers left"
              className="w-9 h-9 rounded-full border border-[#d8d9e0] bg-white text-[#1e1f24] hover:border-[#2e6b21] hover:text-[#2e6b21] flex items-center justify-center shadow-xs transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll offers right"
              className="w-9 h-9 rounded-full border border-[#d8d9e0] bg-white text-[#1e1f24] hover:border-[#2e6b21] hover:text-[#2e6b21] flex items-center justify-center shadow-xs transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-6 md:mt-8 flex gap-4 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2"
        >
          {DEAL_CARDS.map((deal) => (
            <a
              key={deal.id}
              href={deal.href}
              onClick={(e) => go(e, deal.href)}
              className="group snap-start shrink-0 w-[88%] sm:w-[440px] lg:w-[calc(50%-10px)] rounded-[16px] overflow-hidden border border-[#e7eadf] bg-gradient-to-br from-[#f8f5ec] via-[#fdfcf8] to-[#eef5e6] shadow-[0_8px_24px_rgba(30,31,36,0.06)] hover:shadow-[0_12px_30px_rgba(54,133,27,0.13)] transition-all duration-200 flex flex-col justify-between"
            >
              <div className="px-4 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#ffd816] text-[#1e1f24] text-[10px] sm:text-[11px] font-bold uppercase tracking-wide">
                    {deal.badge}
                  </span>
                  <p className="mt-2.5 text-[11px] sm:text-xs font-bold tracking-[0.5px] uppercase text-[#2e6b21]">
                    {deal.eyebrow}
                  </p>
                  <div className="mt-0.5 text-[24px] leading-[28px] sm:text-[32px] sm:leading-[36px] font-black italic tracking-[-0.6px] text-[#1b4332]">
                    {deal.headline}
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#515151] font-medium">
                    {deal.subtext}
                  </p>
                </div>

                <div className="w-[120px] h-[114px] sm:w-[165px] sm:h-[145px] shrink-0 rounded-[12px] overflow-hidden bg-white/80 border border-[#e4ecd9] shadow-sm">
                  <img
                    src={optimizeImageUrl(deal.image, { width: 420 })}
                    alt={deal.eyebrow}
                    width={165}
                    height={145}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>

              <div
                className={`${deal.barBg} text-white px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold tracking-[0.7px] uppercase`}
              >
                <span>{deal.ctaBar}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
