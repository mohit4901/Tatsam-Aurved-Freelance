import { STATS_HIGHLIGHTS } from "../data/homepageData";

export default function ScienceStatsSection() {
  return (
    <section className="w-full bg-white py-10 md:py-16 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto rounded-[8px] border border-[#dce8d5] bg-white min-h-[380px] md:min-h-[420px] flex flex-col justify-between shadow-[0_4px_20px_rgba(54,133,27,0.05)]">
        <div className="text-center px-5 pt-10 md:pt-14 max-w-[820px] mx-auto">
          <h2 className="text-[30px] leading-[36px] md:text-[48px] md:leading-[56px] xl:text-[54px] xl:leading-[62px] font-bold tracking-[-0.4px] text-[#1e1f24]">
            Traditional Botanicals.{" "}
            <span className="text-[#36851b]">Honest Everyday Care.</span>
          </h2>
          <p className="mt-3 text-sm md:text-base leading-6 text-[#515151] font-normal">
            Ayurvedic proprietary formulations spanning liver care, digestive
            support, skin relief, cardiovascular wellness, and daily vitality.
          </p>
        </div>

        <div className="mx-4 mb-4 md:mx-10 md:mb-10 mt-8 rounded-[8px] overflow-hidden bg-[#f2f9eb] border border-[#dce8d5]">
          <div className="hidden md:grid grid-cols-4">
            {STATS_HIGHLIGHTS.map((stat) => (
              <div
                key={stat.label}
                className="py-6 px-6 text-left border-r border-[#dce8d5] last:border-r-0"
              >
                <div className="text-[38px] xl:text-[46px] leading-[52px] font-bold tracking-[-0.4px] text-[#36851b]">
                  {stat.value}
                </div>
                <p className="mt-2 text-xs leading-4 tracking-[0.8px] text-[#1e1f24] font-medium uppercase max-w-[220px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid md:hidden divide-y divide-[#dce8d5]">
            {STATS_HIGHLIGHTS.map((stat) => (
              <div
                key={`mob-${stat.label}`}
                className="px-5 py-4 flex items-center justify-between gap-4"
              >
                <div className="text-[28px] leading-[34px] font-bold text-[#36851b] shrink-0">
                  {stat.value}
                </div>
                <p className="text-[11px] leading-4 tracking-[0.5px] text-[#1e1f24] font-medium uppercase text-right max-w-[190px]">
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
