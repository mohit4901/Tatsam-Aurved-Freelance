import { MARQUEE_ITEMS } from "../data/homepageData";
import { FourPointStarIcon } from "./Icons";

export default function MarqueeStrip() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="w-full bg-white border-t border-[#efefef] py-4 overflow-hidden select-none">
      <div className="animate-marquee items-center">
        {repeated.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center gap-8 pr-8 text-sm font-normal text-[#1e1f24] whitespace-nowrap"
          >
            <span>{item}</span>
            <FourPointStarIcon className="w-3.5 h-3.5 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
