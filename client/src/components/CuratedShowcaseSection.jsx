import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";
import { ArrowRightIcon } from "./Icons";

const CURATED_TABS = [
  {
    id: "liver-gut",
    tabLabel: "Liver & Gut Care",
    pillThumb:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194299/tatsam-ayurved/images/sections/curated_liver_gut.jpg",
    bannerImage:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194299/tatsam-ayurved/images/sections/curated_liver_gut.jpg",
    collectionTitle: "Liver & Digestive Care Collection",
    subtitle: "Gentle daily support with Liv Pure DS & Gastro Syrup",
    href: "/categories/liver-care",
  },
  {
    id: "skin-allergy",
    tabLabel: "Skin Care",
    pillThumb:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194302/tatsam-ayurved/images/sections/curated_skin.jpg",
    bannerImage:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194302/tatsam-ayurved/images/sections/curated_skin.jpg",
    collectionTitle: "AllerZen Skin & Allergy Range",
    subtitle: "Combined internal & topical Ayurvedic soothing care",
    href: "/categories/skin-and-allergy-care",
  },
  {
    id: "heart-care",
    tabLabel: "Heart Wellness",
    pillThumb:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194308/tatsam-ayurved/images/sections/curated_heart.jpg",
    bannerImage:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194308/tatsam-ayurved/images/sections/curated_heart.jpg",
    collectionTitle: "Cardex Forte & Relex Care Range",
    subtitle: "Arjuna bark & classical herbs for everyday circulation",
    href: "/categories/heart-and-cardiovascular",
  },
  {
    id: "vitality",
    tabLabel: "Vitality Range",
    pillThumb:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194311/tatsam-ayurved/images/sections/curated_vitality.jpg",
    bannerImage:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194311/tatsam-ayurved/images/sections/curated_vitality.jpg",
    collectionTitle: "Purush Ratna & Shilajit Collection",
    subtitle: "Traditional strength, stamina & daily restorative herbs",
    href: "/categories/immunity-and-vitality",
  },
  {
    id: "womens-care",
    tabLabel: "Women's Care",
    pillThumb:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194315/tatsam-ayurved/images/sections/curated_womens.jpg",
    bannerImage:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798194315/tatsam-ayurved/images/sections/curated_womens.jpg",
    collectionTitle: "LUCO-21 Women's Wellness Collection",
    subtitle: "Ashoka, Lodhra & Shatavari formulations for daily balance",
    href: "/categories/womens-health",
  },
];

export default function CuratedShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { navigate } = useStore();

  const current = CURATED_TABS[activeIndex] || CURATED_TABS[0];

  const stepCollection = (dir) => {
    setActiveIndex((prev) => (prev + dir + CURATED_TABS.length) % CURATED_TABS.length);
  };

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <section
      id="curated-for-you"
      className="w-full bg-[#f3f7ed] py-10 md:py-16 px-4 lg:px-14"
    >
      <div className="max-w-[1100px] mx-auto">
        <h2 className="text-[22px] leading-[28px] sm:text-[30px] sm:leading-[38px] md:text-[34px] md:leading-[42px] font-bold tracking-[-0.3px] text-[#1e1f24] text-center">
          Curated Specially For You!
        </h2>

        {/* Pill Tabs Bar */}
        <div
          className="mt-5 md:mt-7 flex items-center justify-start lg:justify-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Curated collections"
        >
          {CURATED_TABS.map((tab, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`shrink-0 rounded-full flex items-center gap-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? "bg-gradient-to-r from-[#1d5419] to-[#69b53f] text-white pl-1.5 pr-5 py-1.5 shadow-[0_6px_16px_rgba(34,88,36,0.22)]"
                    : "bg-[#e5eedb] text-[#1e1f24] px-5 py-2.5 hover:bg-[#d9e7cb]"
                }`}
              >
                {isActive && (
                  <img
                    src={optimizeImageUrl(tab.pillThumb, { width: 120 })}
                    alt=""
                    width={34}
                    height={34}
                    className="w-8 h-8 rounded-full object-cover border border-white/75 shrink-0"
                  />
                )}
                <span>{tab.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Banner Card with Left/Right Arrows */}
        <div className="relative mt-4 md:mt-6">
          <a
            key={current.id}
            href={current.href}
            onClick={(e) => go(e, current.href)}
            className="group block rounded-[16px] overflow-hidden bg-white border border-[#e0ead4] shadow-[0_8px_24px_rgba(30,31,36,0.08)] animate-fade-slide"
          >
            <div className="relative w-full aspect-[16/9] max-h-[420px] overflow-hidden bg-[#e7f0dc]">
              <img
                src={optimizeImageUrl(current.bannerImage, { width: 1100 })}
                alt={current.collectionTitle}
                width={1100}
                height={619}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          </a>

          <button
            type="button"
            onClick={() => stepCollection(-1)}
            aria-label="Previous curated collection"
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1e1f24] hover:bg-white hover:text-[#225824] shadow-[0_4px_14px_rgba(0,0,0,0.16)] flex items-center justify-center transition-transform hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => stepCollection(1)}
            aria-label="Next curated collection"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 text-[#1e1f24] hover:bg-white hover:text-[#225824] shadow-[0_4px_14px_rgba(0,0,0,0.16)] flex items-center justify-center transition-transform hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Collection Info Row */}
        <div className="mt-3.5 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#225824]">
              TATSAM
            </span>
            <span className="text-sm sm:text-base font-bold text-[#1e1f24]">
              {current.collectionTitle}
            </span>
            <span className="text-xs sm:text-sm text-[#515151]">
              – {current.subtitle}
            </span>
          </div>

          <a
            href={current.href}
            onClick={(e) => go(e, current.href)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#225824] hover:underline shrink-0"
          >
            <span>Explore Range</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
