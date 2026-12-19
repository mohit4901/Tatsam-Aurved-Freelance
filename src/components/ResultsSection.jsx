import { useState } from "react";
import { CUSTOMER_STORIES } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  StarRatingIcon,
  VerifiedBadgeIcon,
} from "./Icons";

export default function ResultsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const { openProduct } = useStore();
  const total = CUSTOMER_STORIES.length;
  const active = CUSTOMER_STORIES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="results-section"
      className="w-full bg-white py-10 md:py-16 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto border border-[#d8d9e0] rounded-[8px] overflow-hidden bg-white">
        {/* Top Header Box */}
        <div className="bg-[#f9f9fb] px-4 md:px-10 pt-8 pb-6 border-b border-[#d8d9e0] text-center">
          <h2 className="text-[24px] leading-[28px] md:text-[44px] md:leading-[52px] xl:text-[52px] xl:leading-[60px] font-bold tracking-[-0.4px] text-[#1e1f24] max-w-[1100px] mx-auto">
            Real Stories From Tatsam Customers
          </h2>

          <p className="mt-2 text-sm md:text-base text-[#62636c]">
            Verified feedback from families using Tatsam Ayurveda daily
          </p>

          {/* Clean 3-Avatar Centered Customer Initials Strip */}
          <div className="mt-6 flex items-center justify-center gap-3 md:gap-5">
            <button
              type="button"
              onClick={handlePrev}
              className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-[4px] border border-[#d8d9e0] bg-white flex items-center justify-center text-[#1e1f24] hover:border-[#1e1f24] transition-colors"
              aria-label="Previous customer story"
            >
              <ArrowLeftIcon className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-3 md:gap-5 py-1 px-1">
              {[-1, 0, 1].map((offset) => {
                const idx = (activeIndex + offset + total) % total;
                const item = CUSTOMER_STORIES[idx];
                const isSelected = offset === 0;
                return (
                  <button
                    key={`${item.id}-${offset}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={{ backgroundColor: item.avatarColor }}
                    className={`shrink-0 rounded-full text-white font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? "w-14 h-14 md:w-[76px] md:h-[76px] text-lg md:text-2xl ring-2 ring-[#1e1f24] ring-offset-2 shadow-sm"
                        : "w-11 h-11 md:w-[54px] md:h-[54px] text-xs md:text-base opacity-55 hover:opacity-90"
                    }`}
                    aria-label={`View ${item.name}'s review`}
                  >
                    {item.initials}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-[4px] border border-[#d8d9e0] bg-white flex items-center justify-center text-[#1e1f24] hover:border-[#1e1f24] transition-colors"
              aria-label="Next customer story"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Balanced Review Card Showcase (No awkward cut-off product image) */}
        <div
          key={`story-${active.id}`}
          className="animate-fade-slide p-5 md:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-6 md:gap-10 items-center"
        >
          {/* Left: Verified Customer Quote & Details */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-0.5">
                {[0, 1, 2, 3, 4].map((s) => (
                  <StarRatingIcon key={s} className="w-4 h-4" />
                ))}
              </div>
              <VerifiedBadgeIcon className="w-4 h-4 ml-1" />
              <span className="text-xs font-semibold text-[#0080fe]">
                Verified Customer
              </span>
            </div>

            <h3 className="text-xl md:text-[26px] md:leading-[34px] font-bold tracking-[-0.4px] text-[#1e1f24]">
              {active.name} — {active.location}
            </h3>

            <p className="mt-3 md:mt-4 text-sm md:text-lg leading-6 md:leading-7 text-[#515151]">
              &ldquo;{active.quote}&rdquo;
            </p>

            <div className="my-5 h-[1px] bg-[#efefef]" />

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-[#80828d] font-medium text-xs uppercase tracking-wider">
                  Health Goal
                </dt>
                <dd className="text-[#1e1f24] font-semibold mt-1">
                  {active.goal}
                </dd>
              </div>
              <div>
                <dt className="text-[#80828d] font-medium text-xs uppercase tracking-wider">
                  Duration
                </dt>
                <dd className="text-[#1e1f24] font-semibold mt-1">
                  {active.duration}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Clean Remedy Card with View Product Link */}
          <div className="bg-[#f8faf6] border border-[#e7e8ec] rounded-[8px] p-5 flex items-center gap-4">
            <div className="w-24 h-28 shrink-0 rounded-[6px] bg-white border border-[#efefef] p-2 flex items-center justify-center">
              <img
                src={active.productImage}
                alt={active.productUsed}
                width={96}
                height={112}
                loading="lazy"
                decoding="async"
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#36851b]">
                Remedy Used
              </span>
              <h4 className="mt-1 text-base font-bold text-[#1e1f24] leading-snug">
                {active.productUsed}
              </h4>
              <button
                type="button"
                onClick={() => openProduct(active.productId)}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#75ba4b] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <span>View Product</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
