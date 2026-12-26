import { BRAND_ASSETS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";

const ICONIC_RANGES = [
  {
    name: "Liv Pure DS",
    sub: "Liver Detox Care",
    slug: "/products/liv-pure-ds-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
    styleClass: "font-serif tracking-tight font-bold text-[#1e4616]",
    badgeBg: "bg-[#edf6e4]",
  },
  {
    name: "Gastro",
    sub: "Gut & Digestion",
    slug: "/products/gastro-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797845/tatsam-ayurved/images/products/gastro-syrup/primary.webp",
    styleClass: "font-sans tracking-[-0.5px] font-extrabold text-[#78350f]",
    badgeBg: "bg-[#fbf3e4]",
  },
  {
    name: "AllerZen",
    sub: "Skin & Allergy",
    slug: "/products/allerzen-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797841/tatsam-ayurved/images/products/allerzen-syrup/primary.webp",
    styleClass: "font-serif italic font-bold text-[#14532d]",
    badgeBg: "bg-[#e9f5ec]",
  },
  {
    name: "Cardex Forte",
    sub: "Heart Wellness",
    slug: "/products/cardex-forte-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797842/tatsam-ayurved/images/products/cardex-forte-syrup/primary.webp",
    styleClass: "font-sans tracking-tight font-bold text-[#7f1d1d]",
    badgeBg: "bg-[#fbeaea]",
  },
  {
    name: "Purush Ratna",
    sub: "Vitality & Stamina",
    slug: "/products/purush-ratna-avleh",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797857/tatsam-ayurved/images/products/purush-ratna-avleh/primary.webp",
    styleClass: "font-serif font-bold tracking-wide text-[#713f12]",
    badgeBg: "bg-[#faf4e1]",
  },
  {
    name: "LUCO-21",
    sub: "Women's Wellness",
    slug: "/products/luco-21-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797855/tatsam-ayurved/images/products/luco-21-syrup/primary.webp",
    styleClass: "font-sans tracking-[0.5px] font-black text-[#2f661b]",
    badgeBg: "bg-[#eef7e6]",
  },
  {
    name: "Shilajit Gold",
    sub: "Pure Himalayan",
    slug: "/products/shudh-shilajit-gold",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797862/tatsam-ayurved/images/products/shudh-shilajit-gold/primary.webp",
    styleClass: "font-serif font-bold text-[#4a3210]",
    badgeBg: "bg-[#f8f1e2]",
  },
  {
    name: "Immuno Plus+",
    sub: "Daily Immunity",
    slug: "/products/immuno-plus-syrup",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797846/tatsam-ayurved/images/products/immuno-plus-syrup/primary.webp",
    styleClass: "font-sans font-extrabold tracking-tight text-[#1e4616]",
    badgeBg: "bg-[#edf6e4]",
  },
];

const TICKER_MESSAGES = [
  "VALUE COMBO PACKS LIVE",
  "SAVE UP TO 30% ON COMBOS",
  "FREE SHIPPING ABOVE ₹399",
  "100% AYURVEDIC FORMULATIONS",
  "DIRECT WHATSAPP ORDER UPDATES",
];

export default function IconicBrandsSection() {
  const { navigate } = useStore();

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <section aria-label="Our Iconic Brands" className="w-full bg-white">
      <div className="w-full pt-8 pb-7 md:pt-12 md:pb-9 overflow-hidden">
        <div className="max-w-[1358px] mx-auto px-4 lg:px-14">
          <h2 className="text-[22px] leading-[28px] sm:text-[28px] sm:leading-[34px] md:text-[32px] md:leading-[40px] font-bold tracking-[-0.3px] text-[#1e1f24] text-center">
            Our Iconic Brands
          </h2>
        </div>

        {/* Infinite X-Scrolling Brand Logo Lockup Carousel */}
        <div className="mt-5 md:mt-7 w-full overflow-hidden">
          <div className="animate-marquee-slow items-stretch">
            {[0, 1].map((copyIdx) =>
              ICONIC_RANGES.map((item) => (
                <a
                  key={`${copyIdx}-${item.name}`}
                  href={item.slug}
                  onClick={(e) => go(e, item.slug)}
                  className="group shrink-0 mr-3 sm:mr-4 w-[188px] sm:w-[224px] h-[86px] sm:h-[94px] rounded-[12px] border border-[#e6e8ec] bg-white px-3 py-2.5 flex items-center gap-2.5 shadow-[0_2px_10px_rgba(30,31,36,0.04)] hover:border-[#75ba4b] hover:shadow-[0_6px_18px_rgba(54,133,27,0.12)] transition-all duration-200"
                >
                  <div
                    className={`w-12 h-14 sm:w-14 sm:h-16 rounded-[8px] ${item.badgeBg} p-1 flex items-center justify-center shrink-0 overflow-hidden`}
                  >
                    <img
                      src={optimizeImageUrl(item.image, { width: 140 })}
                      alt={item.name}
                      width={56}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-1 mb-0.5">
                      <img
                        src={BRAND_ASSETS.logo}
                        alt=""
                        width={22}
                        height={16}
                        className="h-3.5 w-auto object-contain opacity-85 shrink-0"
                      />
                      <span className="text-[8px] font-bold uppercase tracking-[0.7px] text-[#36851b] truncate">
                        Tatsam
                      </span>
                    </div>
                    <div
                      className={`text-[15px] sm:text-[17px] leading-tight truncate ${item.styleClass}`}
                    >
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.4px] uppercase text-[#62636c] truncate">
                      {item.sub}
                    </div>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bright Lime-Green Announcement Strip */}
      <div className="w-full bg-[#b9eb49] text-[#112b06] py-2.5 overflow-hidden border-y border-[#a6db33] select-none">
        <div className="animate-marquee items-center">
          {[...TICKER_MESSAGES, ...TICKER_MESSAGES].map((text, idx) => (
            <div
              key={`${text}-${idx}`}
              className="inline-flex items-center gap-6 pr-6 shrink-0"
            >
              <span className="text-[12px] sm:text-[13px] font-bold tracking-[0.8px] uppercase whitespace-nowrap">
                {text}
              </span>
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#1e4616]"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
