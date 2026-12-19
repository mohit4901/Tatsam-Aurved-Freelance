import { useState } from "react";
import { CUSTOMER_STORIES } from "../data/homepageData";
import { ArrowLeftIcon, ArrowRightIcon, StarRatingIcon, VerifiedBadgeIcon } from "./Icons";

export default function ResultsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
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

          {/* 3-Item Centered Product/Customer Strip */}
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
                    className={`shrink-0 rounded-full overflow-hidden bg-[#f8faf6] border transition-all p-1.5 ${
                      isSelected
                        ? "w-14 h-14 md:w-[80px] md:h-[80px] border-[#1e1f24] ring-2 ring-[#75ba4b] ring-offset-2"
                        : "w-11 h-11 md:w-[56px] md:h-[56px] border-[#d8d9e0] opacity-60 hover:opacity-95"
                    }`}
                    aria-label={`View ${item.name}'s story`}
                  >
                    <img
                      src={item.productImage}
                      alt={item.productUsed}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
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

        {/* Detail Card Split */}
        <div
          key={`story-${active.id}`}
          className="animate-fade-slide p-5 md:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 md:gap-10 items-center"
        >
          {/* Product Image Frame */}
          <div className="h-[280px] md:h-[340px] w-full rounded-[8px] bg-[#f8faf6] border border-[#efefef] flex items-center justify-center p-6">
            <img
              src={active.productImage}
              alt={active.productUsed}
              className="max-h-full max-w-full object-contain mix-blend-multiply"
            />
          </div>

          {/* Quote & Metadata */}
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

            <h3 className="text-xl md:text-[28px] md:leading-[34px] font-bold tracking-[-0.4px] text-[#1e1f24]">
              {active.name} — {active.location}
            </h3>

            <p className="mt-3 md:mt-4 text-sm md:text-lg leading-6 md:leading-7 text-[#515151]">
              &ldquo;{active.quote}&rdquo;
            </p>

            <div className="my-5 md:my-6 h-[1px] bg-[#efefef]" />

            <dl className="space-y-2.5 text-sm md:text-base">
              <div className="flex items-start gap-4">
                <dt className="w-28 shrink-0 text-[#80828d] font-medium">
                  Health Goal
                </dt>
                <dd className="text-[#1e1f24] font-semibold">{active.goal}</dd>
              </div>
              <div className="flex items-start gap-4">
                <dt className="w-28 shrink-0 text-[#80828d] font-medium">
                  Duration
                </dt>
                <dd className="text-[#1e1f24] font-semibold">
                  {active.duration}
                </dd>
              </div>
              <div className="flex items-start gap-4">
                <dt className="w-28 shrink-0 text-[#80828d] font-medium">
                  Remedy Used
                </dt>
                <dd>
                  <a
                    href="#products-section"
                    className="text-[#36851b] underline underline-offset-2 font-semibold hover:opacity-80"
                  >
                    {active.productUsed}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
