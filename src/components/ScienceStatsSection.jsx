import { useEffect, useRef, useState } from "react";
import { SCIENCE_STATS } from "../data/homepageData";

export default function ScienceStatsSection() {
  const sectionRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [counts, setCounts] = useState(SCIENCE_STATS.map((s) => s.target));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 1000;
          const start = performance.now();
          const animate = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCounts(
              SCIENCE_STATS.map((stat) =>
                Number((stat.target * eased).toFixed(stat.decimals))
              )
            );
            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-white py-10 md:py-16 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto relative rounded-[8px] overflow-hidden min-h-[420px] md:min-h-[460px] flex flex-col justify-between bg-gradient-to-br from-[#0b2a14] via-[#13381c] to-[#1e1f24]">
        {/* Subtle radial glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#75ba4b]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#ffd816]/10 blur-3xl pointer-events-none" />

        {/* Top Heading */}
        <div className="relative z-10 text-center px-5 pt-10 md:pt-14 max-w-[820px] mx-auto">
          <h2 className="text-[30px] leading-[36px] md:text-[48px] md:leading-[56px] xl:text-[54px] xl:leading-[62px] font-bold tracking-[-0.4px] text-white">
            Pure Ayurveda. Real Everyday Relief.
          </h2>
          <p className="mt-3 text-sm md:text-base leading-6 text-white/85 font-normal">
            Safe, natural, and effective formulations across liver care,
            digestion, skin relief, men&apos;s vitality, and women&apos;s
            wellness.
          </p>
        </div>

        {/* Bottom Inset Frosted Glass Stat Bar */}
        <div className="relative z-10 mx-4 mb-4 md:mx-10 md:mb-10 mt-8 rounded-[8px] overflow-hidden backdrop-blur-md bg-white/10 border border-white/20">
          <div className="hidden md:grid grid-cols-4">
            {SCIENCE_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className="py-6 px-6 text-left border-r border-white/20 last:border-r-0"
              >
                <div className="text-[40px] xl:text-[48px] leading-[52px] xl:leading-[56px] font-bold tracking-[-0.4px] text-white">
                  {counts[idx].toFixed(stat.decimals)}
                  {stat.suffix}
                </div>
                <p className="mt-2 text-xs leading-4 tracking-[0.8px] text-white/85 uppercase max-w-[220px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid md:hidden divide-y divide-white/20">
            {SCIENCE_STATS.map((stat, idx) => (
              <div
                key={`mob-${stat.label}`}
                className="px-5 py-4 flex items-center justify-between gap-4"
              >
                <div className="text-[28px] leading-[34px] font-bold text-white shrink-0">
                  {counts[idx].toFixed(stat.decimals)}
                  {stat.suffix}
                </div>
                <p className="text-[11px] leading-4 tracking-[0.5px] text-white/85 uppercase text-right max-w-[190px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
