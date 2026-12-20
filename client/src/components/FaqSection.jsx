import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { HOMEPAGE_FAQS } from "../data/homepageData";

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      id="faq-section"
      className="w-full bg-white py-10 md:py-16 px-4 lg:px-14"
    >
      <div className="max-w-[1358px] mx-auto">
        <h2 className="text-[26px] leading-[32px] md:text-[48px] md:leading-[60px] font-bold tracking-[-0.4px] text-[#1e1f24] text-center mb-8 md:mb-10">
          Frequently Asked Questions
        </h2>

        <div className="max-w-[858px] mx-auto space-y-3">
          {HOMEPAGE_FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.question}
                className="border border-[#d8d9e0] rounded-[4px] bg-white overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-4 md:px-6 py-4 md:py-5 flex items-center justify-between gap-4 text-left text-sm md:text-base font-medium text-[#1e1f24] hover:bg-[#fcfcfd] transition-colors"
                >
                  <span>{faq.question}</span>
                  <span
                    className={`shrink-0 text-[#1e1f24] transition-transform duration-250 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4 stroke-[2]" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2]" />
                    )}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 md:px-6 pb-5 pt-3 border-t border-[#efefef] text-sm leading-6 text-[#515151]">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
