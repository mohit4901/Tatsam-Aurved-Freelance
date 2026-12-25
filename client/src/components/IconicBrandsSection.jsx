import { useStore } from "../context/StoreContext";

const ICONIC_RANGES = [
  {
    name: "Liv Pure DS",
    sub: "LIVER DETOX CARE",
    slug: "/products/liv-pure-ds-syrup",
    accent: "#2e6b21",
    styleClass: "font-serif tracking-tight font-bold text-[#1e4616]",
  },
  {
    name: "Gastro",
    sub: "GUT & DIGESTION",
    slug: "/products/gastro-syrup",
    accent: "#b45309",
    styleClass: "font-sans tracking-[-0.6px] font-extrabold text-[#78350f]",
  },
  {
    name: "AllerZen",
    sub: "SKIN & ALLERGY",
    slug: "/products/allerzen-syrup",
    accent: "#166534",
    styleClass: "font-serif italic font-bold text-[#14532d]",
  },
  {
    name: "Cardex Forte",
    sub: "HEART WELLNESS",
    slug: "/products/cardex-forte-syrup",
    accent: "#991b1b",
    styleClass: "font-sans tracking-tight font-bold text-[#7f1d1d]",
  },
  {
    name: "Purush Ratna",
    sub: "VITALITY & STAMINA",
    slug: "/products/purush-ratna-avleh",
    accent: "#854d0e",
    styleClass: "font-serif font-bold tracking-wide text-[#713f12]",
  },
  {
    name: "LUCO-21",
    sub: "WOMEN'S WELLNESS",
    slug: "/products/luco-21-syrup",
    accent: "#3f6212",
    styleClass: "font-sans tracking-[0.6px] font-black text-[#2f661b]",
  },
];

const TICKER_MESSAGES = [
  "VALUE COMBO PACKS LIVE",
  "SAVE UP TO 31% ON COMBOS",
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
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14 pt-8 pb-6 md:pt-12 md:pb-8">
        <h2 className="text-[22px] leading-[28px] sm:text-[28px] sm:leading-[34px] md:text-[32px] md:leading-[40px] font-bold tracking-[-0.3px] text-[#1e1f24] text-center">
          Our Iconic Brands
        </h2>

        <div className="mt-5 md:mt-7 flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 lg:grid lg:grid-cols-6">
          {ICONIC_RANGES.map((item) => (
            <a
              key={item.name}
              href={item.slug}
              onClick={(e) => go(e, item.slug)}
              className="group shrink-0 w-[132px] sm:w-[152px] lg:w-auto h-[84px] sm:h-[94px] rounded-[10px] border border-[#e6e8ec] bg-white px-3 py-2.5 flex flex-col items-center justify-center text-center shadow-[0_2px_10px_rgba(30,31,36,0.04)] hover:border-[#75ba4b] hover:shadow-[0_6px_18px_rgba(54,133,27,0.12)] transition-all duration-200"
            >
              <span
                className={`text-[17px] sm:text-[19px] leading-tight group-hover:scale-105 transition-transform ${item.styleClass}`}
              >
                {item.name}
              </span>
              <span className="mt-1.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.8px] uppercase text-[#62636c]">
                {item.sub}
              </span>
            </a>
          ))}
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
