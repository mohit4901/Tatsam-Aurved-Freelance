function DualLeafShieldSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path d="M22 25c-4-4-10-3-12 2s2 12 10 15l12 9 12-9c8-3 12-10 10-15s-8-6-12-2l-10 9-10-9z" stroke="#225824" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 38l8 6 8-6" stroke="#7ac54f" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="5" stroke="#7ac54f" strokeWidth="2.5" />
    </svg>
  );
}

function RemedyBottleBadgeSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path d="M32 8l6 4 7-1 3 6 7 2-1 7 4 6-4 6 1 7-7 2-3 6-7-1-6 4-6-4-7 1-3-6-7-2 1-7-4-6 4-6-1-7 7-2 3-6 7 1 6-4z" stroke="#7ac54f" strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="26" y="24" width="12" height="19" rx="2" stroke="#225824" strokeWidth="2.6" />
      <path d="M28 24v-4h8v4" stroke="#225824" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function AwardMedalSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <circle cx="32" cy="24" r="14" stroke="#7ac54f" strokeWidth="2.8" />
      <path d="M25 36l-4 18 11-5 11 5-4-18" stroke="#225824" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 17l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5-3.6-3.5 5-.7L32 17z" stroke="#225824" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

function DosageFormsSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path d="M16 32h32c0 10-7 18-16 18s-16-8-16-18z" stroke="#225824" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M22 50h20" stroke="#225824" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M36 32l9-14" stroke="#7ac54f" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M24 22c0-5 5-8 8-8s4 5 0 8c-3 2-8 2-8 0z" stroke="#7ac54f" strokeWidth="2.4" />
    </svg>
  );
}

function BotanicalScienceSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path d="M26 14h12v4l-2 10 10 18a4 4 0 0 1-3.5 6H21.5a4 4 0 0 1-3.5-6l10-18-2-10v-4z" stroke="#225824" strokeWidth="2.8" strokeLinejoin="round" />
      <circle cx="43" cy="24" r="7" stroke="#7ac54f" strokeWidth="2.5" />
      <path d="M40 24h6M43 21v6" stroke="#7ac54f" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function MadeInIndiaBadgeSvg() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path d="M12 22h40l-4 10 4 10H12l4-10-4-10z" stroke="#7ac54f" strokeWidth="2.8" strokeLinejoin="round" />
      <text x="32" y="36" textAnchor="middle" fill="#225824" fontSize="12" fontWeight="800" fontFamily="sans-serif">
        INDIA
      </text>
      <path d="M22 14h20M22 50h20" stroke="#7ac54f" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

const TRUST_HIGHLIGHTS = [
  {
    Icon: DualLeafShieldSvg,
    title: "100% Authentic",
    subtitle: "Ayurvedic Formulas",
  },
  {
    Icon: AwardMedalSvg,
    title: "19+ Remedies",
    subtitle: "Targeted Care",
  },
  {
    Icon: RemedyBottleBadgeSvg,
    title: "6 Wellness",
    subtitle: "Core Categories",
  },
  {
    Icon: DosageFormsSvg,
    title: "7+ Forms",
    subtitle: "Syrups, Caps & Oils",
  },
  {
    Icon: BotanicalScienceSvg,
    title: "Transparent",
    subtitle: "Herb Labeling",
  },
  {
    Icon: MadeInIndiaBadgeSvg,
    title: "Proudly",
    subtitle: "Made In India",
  },
];

export default function MissionTrustGridSection() {
  return (
    <section className="relative w-full bg-gradient-to-b from-[#f3f7ef] via-[#f8faf5] to-white py-11 md:py-16 px-4 lg:px-14 overflow-hidden">
      {/* Subtle botanical watermark aura */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#e3f0d5]/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-[920px] mx-auto text-center">
        <h2 className="text-[22px] leading-[30px] sm:text-[32px] sm:leading-[40px] md:text-[38px] md:leading-[46px] font-semibold tracking-[-0.4px] text-[#225824] max-w-[680px] mx-auto">
          Every formulation reflects our commitment to authentic everyday Ayurveda.
        </h2>

        <p className="mt-3 sm:mt-4 text-[13px] sm:text-base leading-5 sm:leading-6 text-[#3d4240] max-w-[560px] mx-auto">
          Our Primary Mission Is To Unite Classical Ayurvedic Botanicals With
          Transparent Modern Standards For Daily Family Wellness Across India.
        </p>

        <div className="mt-9 md:mt-12 grid grid-cols-3 gap-x-3 gap-y-7 sm:gap-8">
          {TRUST_HIGHLIGHTS.map(({ Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex flex-col items-center text-center px-1"
            >
              <Icon />
              <div className="mt-2.5 text-[13px] sm:text-base font-bold text-[#1e1f24] leading-tight">
                {title}
              </div>
              <div className="mt-0.5 text-[11px] sm:text-sm text-[#515151] leading-tight">
                {subtitle}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
