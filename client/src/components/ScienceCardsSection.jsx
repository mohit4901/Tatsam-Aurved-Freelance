import { CATEGORY_SPOTLIGHT_CARDS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";

export default function ScienceCardsSection() {
  const { navigate } = useStore();

  return (
    <section
      id="science-section"
      className="w-full bg-white py-10 md:py-16 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto">
        <h2 className="text-[24px] leading-[30px] md:text-[42px] md:leading-[50px] xl:text-[48px] xl:leading-[56px] font-bold tracking-[-0.8px] text-[#1e1f24] mb-6 md:mb-10">
          Explore Tatsam Ayurved Categories
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {CATEGORY_SPOTLIGHT_CARDS.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate(`/shop?category=${card.categorySlug}`)}
              className="group text-left flex flex-col gap-3 rounded-[8px] border border-[#efefef] p-3 md:p-4 bg-[#fcfcfd] hover:border-[#75ba4b] transition-colors"
            >
              <div className="h-[180px] md:h-[220px] w-full rounded-[6px] overflow-hidden bg-[#f8faf6] flex items-center justify-center p-3">
                <img
                  src={card.image}
                  alt={card.title}
                  width={260}
                  height={220}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 w-full">
                <div>
                  <span className="block text-sm md:text-base font-bold text-[#1e1f24] group-hover:text-[#36851b] transition-colors">
                    {card.title}
                  </span>
                  <span className="block text-xs text-[#62636c] mt-0.5 line-clamp-1">
                    {card.subtitle}
                  </span>
                </div>
                <span className="w-8 h-8 md:w-9 md:h-9 shrink-0 rounded-[4px] bg-[#75ba4b] text-white flex items-center justify-center group-hover:opacity-90 transition-opacity">
                  <ArrowRightIcon className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
