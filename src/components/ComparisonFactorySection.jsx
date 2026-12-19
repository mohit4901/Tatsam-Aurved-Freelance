import { ASSETS, COMPARISON_ROWS } from "../data/homepageData";
import { CheckMarkIcon } from "./Icons";

export default function ComparisonFactorySection() {
  return (
    <section
      id="why-tatsam"
      className="w-full bg-[#1e1f24] py-12 md:py-20 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto">
        {/* Top Mint Card */}
        <div className="bg-[#ddf4d3] rounded-[8px] p-4 md:p-8 lg:p-10">
          {/* Desktop Layout */}
          <div className="hidden lg:grid lg:grid-cols-[290px_1fr] xl:grid-cols-[320px_1fr] gap-8 items-center">
            <div className="w-[290px] h-[290px] xl:w-[320px] xl:h-[320px] rounded-[8px] bg-white p-6 flex flex-col items-center justify-center text-center shadow-sm">
              <img
                src={ASSETS.logo}
                alt="Tatsam Ayurveda"
                width={460}
                height={339}
                loading="lazy"
                decoding="async"
                className="w-48 h-auto object-contain"
              />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[1.2px] text-[#36851b]">
                100% Authentic Ayurveda
              </p>
              <p className="mt-1 text-xs text-[#515151] leading-4">
                Pure botanical extracts with zero synthetic shortcuts
              </p>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[680px]">
                {/* Header Criteria Row */}
                <div className="grid grid-cols-[210px_repeat(5,1fr)] items-stretch">
                  <div className="h-20" />
                  {COMPARISON_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="h-20 flex items-center justify-center text-center text-[11px] xl:text-[12px] leading-4 tracking-[0.5px] text-[#1e1f24] px-2 border-l border-[#c6dfb9] font-medium"
                    >
                      {row.label}
                    </div>
                  ))}
                </div>

                {/* Tatsam Ayurveda Highlighted Green Row */}
                <div className="grid grid-cols-[210px_repeat(5,1fr)] items-stretch bg-[#75ba4b] rounded-[4px] overflow-hidden">
                  <div className="h-24 flex items-center justify-center text-[18px] xl:text-[22px] font-bold tracking-[-0.4px] text-white px-3 text-center">
                    Tatsam Ayurveda
                  </div>
                  {COMPARISON_ROWS.map((row) => (
                    <div
                      key={`tatsam-${row.label}`}
                      className="h-24 flex items-center justify-center text-white border-l border-white/25"
                    >
                      <CheckMarkIcon className="w-6 h-6" />
                    </div>
                  ))}
                </div>

                {/* Other Brands Row */}
                <div className="grid grid-cols-[210px_repeat(5,1fr)] items-stretch">
                  <div className="h-24 flex items-center justify-center text-lg xl:text-xl font-bold tracking-[-0.4px] text-[#1e1f24] px-4">
                    Other Brands
                  </div>
                  {COMPARISON_ROWS.map((row) => (
                    <div
                      key={`other-${row.label}`}
                      className="h-24 flex items-center justify-center text-sm font-medium text-[#1e1f24] border-l border-[#c6dfb9]"
                    >
                      {row.others === "—" ? (
                        <span className="inline-block w-3.5 h-[2px] bg-[#1e1f24]" />
                      ) : (
                        row.others
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="lg:hidden">
            <div className="w-full rounded-[8px] bg-white p-6 flex flex-col items-center justify-center text-center mb-5">
              <img
                src={ASSETS.logo}
                alt="Tatsam Ayurveda"
                width={460}
                height={339}
                loading="lazy"
                decoding="async"
                className="w-44 h-auto object-contain"
              />
              <p className="mt-3 text-xs font-semibold uppercase tracking-[1px] text-[#36851b]">
                Rooted in Nature • Backed by Ayurveda
              </p>
            </div>

            <div className="w-full">
              <div className="grid grid-cols-[1.25fr_1fr_0.85fr] items-stretch">
                <div className="py-3" />
                <div className="bg-[#75ba4b] text-white font-bold text-sm leading-tight rounded-t-[4px] py-4 px-2 flex items-center justify-center text-center">
                  Tatsam Ayurveda
                </div>
                <div className="text-[#1e1f24] font-bold text-sm leading-tight py-4 px-2 flex items-center justify-center text-center">
                  Other Brands
                </div>
              </div>

              {COMPARISON_ROWS.map((row, idx) => {
                const isLast = idx === COMPARISON_ROWS.length - 1;
                return (
                  <div
                    key={`mob-${row.label}`}
                    className="grid grid-cols-[1.25fr_1fr_0.85fr] items-stretch"
                  >
                    <div className="py-4 pr-3 text-xs leading-4 font-medium text-[#1e1f24] border-t border-[#c6dfb9] flex items-center">
                      {row.label}
                    </div>
                    <div
                      className={`bg-[#75ba4b] text-white flex items-center justify-center py-4 border-t border-white/25 ${
                        isLast ? "rounded-b-[4px]" : ""
                      }`}
                    >
                      <CheckMarkIcon className="w-5 h-5" />
                    </div>
                    <div className="py-4 text-xs font-medium text-[#1e1f24] border-t border-[#c6dfb9] flex items-center justify-center">
                      {row.others === "—" ? (
                        <span className="inline-block w-3 h-[2px] bg-[#1e1f24]" />
                      ) : (
                        row.others
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Heritage Story */}
        <div className="mt-12 md:mt-16 text-center max-w-[1160px] mx-auto px-2">
          <h2 className="text-[28px] leading-[34px] md:text-[48px] md:leading-[56px] xl:text-[54px] xl:leading-[62px] font-bold tracking-[-0.4px] text-white">
            Rooted in Nature. Backed by Ayurveda.
          </h2>
          <p className="mt-4 text-sm md:text-lg leading-6 md:leading-7 text-white/75 font-normal max-w-[880px] mx-auto">
            Every Tatsam Ayurveda formulation is crafted with classical Ayurvedic
            herbs, standardized botanical extracts, and strict quality checks—so
            you receive safe, natural, and effective care in every bottle.
          </p>
        </div>
      </div>
    </section>
  );
}
