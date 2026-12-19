import { useState } from "react";
import { HeartPulse, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { JOURNEY_STEPS } from "../data/homepageData";

const STEP_ICONS = [Leaf, HeartPulse, Sparkles, ShieldCheck];

export default function JourneyTimelineSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section className="w-full bg-white py-10 md:py-16 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto">
        <h2 className="text-[24px] leading-[28px] md:text-[44px] md:leading-[52px] xl:text-[52px] xl:leading-[60px] font-bold tracking-[-0.4px] text-[#1e1f24] text-left md:text-center">
          Your Tatsam Wellness Journey
        </h2>

        {/* Desktop 4-Column Horizontal Timeline */}
        <div className="hidden lg:block mt-12 relative">
          <div className="absolute top-[11px] left-[12%] right-[12%] h-[1px] bg-[#d8d9e0]" />

          <div className="grid grid-cols-4 gap-6">
            {JOURNEY_STEPS.map((step, index) => {
              const isActive = index === activeStep;
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              return (
                <button
                  key={step.week}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={`flex flex-col items-center text-center transition-opacity duration-200 ${
                    isActive ? "opacity-100" : "opacity-60 hover:opacity-95"
                  }`}
                >
                  <div
                    className={`relative z-10 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center bg-white ${
                      isActive ? "border-[#75ba4b]" : "border-[#d8d9e0]"
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isActive ? "bg-[#75ba4b]" : "bg-[#b9bbc6]"
                      }`}
                    />
                  </div>

                  <p className="mt-4 text-xs font-bold tracking-[0.72px] text-[#36851b] uppercase">
                    {step.week}
                  </p>

                  <div
                    className={`mt-4 w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[#f2f9eb] text-[#36851b] border-2 border-[#75ba4b]"
                        : "bg-[#f5f5f5] text-[#62636c] border border-[#e7e8ec]"
                    }`}
                  >
                    <Icon className="w-8 h-8 stroke-[1.75]" />
                  </div>

                  <h3 className="mt-4 text-base font-bold text-[#1e1f24]">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#62636c]">
                    {step.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="lg:hidden mt-7 relative pl-6 space-y-6">
          <div className="absolute left-[7px] top-2 bottom-4 w-[2px] bg-[#efefef]" />
          <div className="absolute left-[7px] top-2 h-16 w-[2px] bg-[#75ba4b]" />

          {JOURNEY_STEPS.map((step, index) => {
            const isActive = index === activeStep;
            const Icon = STEP_ICONS[index % STEP_ICONS.length];
            return (
              <div
                key={`mob-${step.week}`}
                onClick={() => setActiveStep(index)}
                className={`relative flex items-start justify-between gap-4 transition-opacity ${
                  isActive ? "opacity-100" : "opacity-70"
                }`}
              >
                <span
                  className={`absolute -left-[22px] top-1 w-3.5 h-3.5 rounded-full border-2 bg-white ${
                    isActive ? "border-[#75ba4b]" : "border-[#cdced7]"
                  }`}
                >
                  <span
                    className={`block w-1.5 h-1.5 rounded-full m-[2px] ${
                      isActive ? "bg-[#75ba4b]" : "bg-[#b9bbc6]"
                    }`}
                  />
                </span>

                <div className="flex-1">
                  <p className="text-xs font-bold tracking-[0.6px] text-[#36851b] uppercase">
                    {step.week}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-[#1e1f24]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-[#62636c]">
                    {step.description}
                  </p>
                </div>

                <div className="w-14 h-14 shrink-0 rounded-full bg-[#f2f9eb] text-[#36851b] border border-[#ddf4d3] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
