import { ASSETS } from "../data/homepageData";

export default function HeroSection() {
  return (
    <section id="top" className="relative w-full overflow-hidden bg-[#0a2912]">
      <img
        src={ASSETS.heroDesktop}
        alt="100% Ayurvedic — Tatsam Ayurveda — Pure, Natural & Trusted Care."
        className="w-full h-auto block"
      />
    </section>
  );
}
