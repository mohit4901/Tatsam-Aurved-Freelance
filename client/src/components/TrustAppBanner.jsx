import { BRAND_ASSETS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";

export default function TrustAppBanner() {
  const { navigate } = useStore();

  return (
    <section className="w-full bg-white py-6 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto bg-[#1e1f24] rounded-[8px] px-5 py-10 md:px-12 md:py-16 flex flex-col items-center text-center">
        <div className="bg-white rounded-[8px] px-4 py-2 mb-6 shadow-sm">
          <img
            src={BRAND_ASSETS.logo}
            alt="Tatsam Ayurved"
            width={460}
            height={339}
            loading="lazy"
            decoding="async"
            className="h-12 md:h-14 w-auto object-contain"
          />
        </div>

        <h2 className="text-[22px] leading-[28px] md:text-[46px] md:leading-[54px] font-bold tracking-[-0.4px] text-[#f2f9eb]">
          Pure, Natural &amp; Trusted Ayurvedic Care
        </h2>

        <p className="mt-4 max-w-[680px] text-xs md:text-base leading-5 md:leading-6 text-white/75 font-normal">
          Explore our complete collection of 19 Ayurvedic proprietary remedies
          for liver health, digestion, skin care, heart support, immunity, and
          women&apos;s wellness.
        </p>

        <div className="mt-7 flex items-center justify-center gap-3 md:gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="inline-flex items-center justify-center h-12 px-6 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm font-semibold tracking-[-0.4px] hover:opacity-90 transition-opacity"
          >
            <span>Explore All Remedies |</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="inline-flex items-center justify-center h-12 px-6 gap-2 rounded-[4px] bg-white/10 text-white text-sm font-semibold tracking-[-0.4px] hover:bg-white/15 transition-colors"
          >
            <span>Contact Support |</span>
            <ArrowRightIcon className="w-4 h-4 text-[#75ba4b]" />
          </button>
        </div>
      </div>
    </section>
  );
}
