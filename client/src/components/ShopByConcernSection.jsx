import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";

const CONCERN_CARDS = [
  {
    title: "Liver & Detox",
    slug: "/categories/liver-care",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194279/tatsam-ayurved/images/sections/concern_liver.jpg",
  },
  {
    title: "Gas & Bloating",
    slug: "/categories/gut-and-digestion",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194281/tatsam-ayurved/images/sections/concern_gut.jpg",
  },
  {
    title: "Skin & Allergy",
    slug: "/categories/skin-and-allergy-care",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194282/tatsam-ayurved/images/sections/concern_skin.jpg",
  },
  {
    title: "Heart Wellness",
    slug: "/categories/heart-and-cardiovascular",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194285/tatsam-ayurved/images/sections/concern_heart.jpg",
  },
  {
    title: "Vitality & Stamina",
    slug: "/categories/immunity-and-vitality",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194287/tatsam-ayurved/images/sections/concern_vitality.jpg",
  },
  {
    title: "Women's Care",
    slug: "/categories/womens-health",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194296/tatsam-ayurved/images/sections/concern_womens.jpg",
  },
];

export default function ShopByConcernSection() {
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
    const step = Math.max(240, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section
      id="shop-by-concern"
      className="w-full bg-[#f4f7ef] py-9 md:py-14 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="hidden sm:block w-[76px]" aria-hidden="true" />
          <h2 className="text-[22px] leading-[28px] sm:text-[30px] sm:leading-[38px] md:text-[34px] md:leading-[42px] font-bold tracking-[-0.3px] text-[#1e1f24] text-center flex-1">
            Shop by Concern
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll concerns left"
              className="w-9 h-9 rounded-full border border-[#d4dfc7] bg-white text-[#1e1f24] hover:border-[#2e6b21] hover:text-[#2e6b21] flex items-center justify-center shadow-xs transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll concerns right"
              className="w-9 h-9 rounded-full border border-[#d4dfc7] bg-white text-[#1e1f24] hover:border-[#2e6b21] hover:text-[#2e6b21] flex items-center justify-center shadow-xs transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-6 md:mt-8 grid grid-flow-col auto-cols-[144px] sm:auto-cols-[185px] lg:auto-cols-[calc((100%-64px)/5)] gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-1"
        >
          {CONCERN_CARDS.map((card) => (
            <a
              key={card.title}
              href={card.slug}
              onClick={(e) => go(e, card.slug)}
              className="group flex flex-col items-center text-center min-w-0"
            >
              <div className="w-full aspect-square rounded-[12px] overflow-hidden bg-white border border-[#e3ebd9] shadow-[0_4px_14px_rgba(30,31,36,0.05)]">
                <img
                  src={optimizeImageUrl(card.image, { width: 420 })}
                  alt={`${card.title} — Tatsam Ayurved`}
                  width={320}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-2.5 text-xs sm:text-sm font-semibold text-[#1e1f24] group-hover:text-[#2e6b21] transition-colors">
                {card.title}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
