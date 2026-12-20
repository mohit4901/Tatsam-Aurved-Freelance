import { BRAND_ASSETS } from "../data/homepageData";

export default function HeroSection() {
  return (
    <section id="top" className="relative w-full overflow-hidden bg-[#0a2912]">
      <picture>
        <source media="(max-width: 767px)" srcSet={BRAND_ASSETS.heroMobile} />
        <img
          src={BRAND_ASSETS.heroDesktop}
          alt="100% Ayurvedic — Tatsam Ayurved — Pure, Natural & Trusted Care."
          width={1440}
          height={617}
          fetchPriority="high"
          decoding="async"
          className="w-full h-auto block"
        />
      </picture>
    </section>
  );
}
