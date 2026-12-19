import { useEffect, useRef, useState } from "react";
import { ROOT_CAUSES } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";

export default function RootCausesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState("next");
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);
  const pauseTimeoutRef = useRef(null);
  const { setIsQuizModalOpen, openProduct } = useStore();

  const total = ROOT_CAUSES.length;
  const activeCause = ROOT_CAUSES[activeIndex];

  const selectIndex = (nextIdx, dir = "next") => {
    setDirection(dir);
    setActiveIndex((nextIdx + total) % total);
  };

  const handleManualSelect = (nextIdx, dir) => {
    selectIndex(nextIdx, dir);
    setIsPaused(true);
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => setIsPaused(false), 7000);
  };

  // Auto-rotate wheel smoothly like the reference site
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setDirection("next");
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 35) {
      if (diff > 0) {
        handleManualSelect(activeIndex + 1, "next");
      } else {
        handleManualSelect(activeIndex - 1, "prev");
      }
    }
    touchStartX.current = null;
  };

  const wheelOffsets = [-2, -1, 0, 1, 2];
  const getCauseAtOffset = (offset) => {
    const idx = (activeIndex + offset + total) % total;
    return { cause: ROOT_CAUSES[idx], idx, offset };
  };

  return (
    <section
      id="root-causes"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-white py-12 md:py-20 px-4 lg:px-14 overflow-hidden"
    >
      <div className="max-w-[1358px] mx-auto">
        <h2 className="text-[24px] leading-[28px] md:text-[42px] md:leading-[50px] xl:text-[52px] xl:leading-[60px] font-bold tracking-[-0.4px] text-[#1e1f24] text-center md:text-left max-w-[860px] mx-auto md:mx-0">
          Six Everyday Health Concerns. Which One Needs Care?
        </h2>

        {/* Desktop 3-Column Interactive Animated Wheel */}
        <div className="hidden lg:flex items-center justify-between mt-12 xl:mt-14">
          {/* Left Vertical Selector Wheel with Smooth Edge Fade */}
          <div
            key={`v-wheel-${activeIndex}`}
            className={`relative w-[280px] xl:w-[320px] shrink-0 flex flex-col items-stretch gap-3 py-4 select-none mask-fade-y ${
              direction === "next" ? "animate-wheel-v-next" : "animate-wheel-v-prev"
            }`}
          >
            {wheelOffsets.map((offset) => {
              const { cause, idx } = getCauseAtOffset(offset);
              const isActive = offset === 0;
              const isEdge = Math.abs(offset) === 2;
              return (
                <button
                  key={`${cause.id}-${offset}`}
                  type="button"
                  onClick={() =>
                    handleManualSelect(idx, offset >= 0 ? "next" : "prev")
                  }
                  className={`h-14 w-full px-5 rounded-[6px] text-sm xl:text-base font-medium transition-all duration-300 flex items-center justify-center text-center ${
                    isActive
                      ? "bg-[#75ba4b] text-white font-semibold shadow-sm scale-[1.02]"
                      : isEdge
                      ? "bg-[#f9f9fb]/60 text-[#1e1f24]/35 border border-[#efefef]/60 hover:text-[#1e1f24]/70"
                      : "bg-white text-[#1e1f24]/70 border border-[#e7e8ec] hover:border-[#75ba4b]/60 hover:text-[#1e1f24]"
                  }`}
                >
                  {cause.title}
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-w-[24px] max-w-[70px] h-[1px] bg-[#d8d9e0]" />

          {/* Center Circular Product Spotlight */}
          <div className="relative w-[340px] h-[340px] xl:w-[420px] xl:h-[420px] shrink-0 rounded-full overflow-hidden bg-[#f8faf6] border-4 border-[#e7f3df] p-8 shadow-sm flex items-center justify-center">
            <img
              key={activeCause.id}
              src={activeCause.image}
              alt={activeCause.productName}
              width={360}
              height={360}
              loading="lazy"
              decoding="async"
              className="animate-spotlight-in w-full h-full object-contain mix-blend-multiply"
            />
          </div>

          <div className="flex-1 min-w-[24px] max-w-[70px] h-[1px] bg-[#d8d9e0]" />

          {/* Right Elevated White Description Card */}
          <div
            key={`card-${activeCause.id}`}
            className="animate-fade-slide w-[340px] xl:w-[400px] shrink-0 bg-white border border-[#efefef] rounded-[8px] p-6 xl:p-8 shadow-[0_12px_36px_rgba(30,31,36,0.08)]"
          >
            <span className="inline-block px-2.5 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold mb-3">
              {activeCause.productName}
            </span>
            <p className="text-sm xl:text-[15px] leading-6 text-[#515151] font-normal">
              {activeCause.description}
            </p>
            <button
              type="button"
              onClick={() => openProduct(activeCause.productId)}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#36851b] hover:underline"
            >
              <span>Explore Remedy</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Selector Layout with Smooth Slide, Swipe & Edge Fade */}
        <div
          className="flex lg:hidden flex-col items-center mt-6"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-full overflow-hidden py-2 mask-fade-x">
            <div
              key={`mob-wheel-${activeIndex}`}
              className={`w-full flex items-center justify-center gap-2 ${
                direction === "next" ? "animate-wheel-next" : "animate-wheel-prev"
              }`}
            >
              {[-1, 0, 1].map((offset) => {
                const { cause, idx } = getCauseAtOffset(offset);
                const isActive = offset === 0;
                return (
                  <button
                    key={`${cause.id}-mob-${offset}`}
                    type="button"
                    onClick={() =>
                      handleManualSelect(idx, offset >= 0 ? "next" : "prev")
                    }
                    className={`px-4 py-3 rounded-[4px] text-xs font-medium whitespace-nowrap transition-all duration-300 ${
                      isActive
                        ? "bg-[#75ba4b] text-white font-semibold shrink-0 shadow-sm scale-100"
                        : "bg-white text-[#1e1f24]/55 border border-[#e7e8ec] truncate max-w-[115px] scale-95"
                    }`}
                  >
                    {cause.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] rounded-full overflow-hidden bg-[#f8faf6] border-4 border-[#e7f3df] p-6 flex items-center justify-center">
            <img
              key={`${activeCause.id}-mobile`}
              src={activeCause.image}
              alt={activeCause.productName}
              width={240}
              height={240}
              loading="lazy"
              decoding="async"
              className="animate-spotlight-in w-full h-full object-contain mix-blend-multiply"
            />
          </div>

          <div className="w-[1px] h-7 bg-[#d8d9e0]" />

          <div
            key={`card-mob-${activeCause.id}`}
            className="animate-fade-slide w-full bg-white border border-[#efefef] rounded-[8px] p-5 shadow-[0_8px_24px_rgba(30,31,36,0.06)]"
          >
            <span className="inline-block px-2.5 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold mb-2.5">
              {activeCause.productName}
            </span>
            <p className="text-sm leading-6 text-[#515151]">
              {activeCause.description}
            </p>
          </div>
        </div>

        {/* Sub-CTA Row */}
        <div className="mt-10 md:mt-14 pt-8 md:pt-10 border-t border-[#efefef] flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
          <h3 className="text-lg md:text-2xl font-bold tracking-[-0.4px] text-[#1e1f24] text-center">
            Not Sure Which Remedy Fits You?
          </h3>
          <button
            type="button"
            onClick={() => setIsQuizModalOpen(true)}
            className="inline-flex items-center justify-center h-[48px] md:h-[56px] px-5 md:px-6 gap-2 rounded-[4px] bg-[#ffd816] text-[#1e1f24] text-sm sm:text-base font-semibold tracking-[-0.4px] whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            <span>Take 2-Min Wellness Quiz |</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
