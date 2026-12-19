import { Headphones, PhoneCall, Truck } from "lucide-react";
import {
  ASSETS,
  FOOTER_CATEGORIES,
  FOOTER_LEGAL_LINKS,
  FOOTER_QUICK_LINKS,
} from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon, ArrowUpIcon } from "./Icons";

export default function Footer() {
  const { setIsQuizModalOpen, setIsLoginModalOpen, goHome } = useStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (e, href) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      goHome(href);
    }
  };

  return (
    <footer className="w-full bg-[#1e1f24] text-white pt-10 md:pt-14 pb-8 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto">
        {/* Top 3 Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-semibold text-white">
                Free Shipping
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5">
                On Orders Above Rs.399
              </p>
            </div>
          </div>

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-semibold text-white">
                We Support
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5">
                Monday to Saturday, 10 am to 6 pm
              </p>
            </div>
          </div>

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm md:text-base font-semibold text-white">
                Ayurvedic Guidance
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5">
                Find the right remedy for your need
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsQuizModalOpen(true)}
              aria-label="Open Wellness Finder"
              className="w-10 h-10 shrink-0 rounded-[4px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.9fr_0.9fr_1fr_auto] gap-8 lg:gap-10 pb-12 border-b border-white/10">
          {/* Brand Bio Column */}
          <div>
            <div className="inline-block bg-white rounded-[6px] px-3 py-2">
              <img
                src={ASSETS.logo}
                alt="Tatsam Ayurveda"
                width={460}
                height={339}
                loading="lazy"
                decoding="async"
                className="h-12 w-auto object-contain"
              />
            </div>
            <p className="mt-5 text-sm md:text-base font-bold text-white leading-snug">
              Rooted in Nature. Backed by Ayurveda.
            </p>
            <p className="mt-3 text-sm leading-5 font-normal tracking-[-0.4px] text-white/60">
              Tatsam Ayurveda crafts authentic, classical Ayurvedic remedies for
              everyday Indian health—supporting liver detox (Liv Pure DS),
              digestion (Gastro Syrup), men&apos;s vitality (Purush Ratna
              Avleh), skin allergy care (AllerZen), and women&apos;s wellness
              (LUCO-21).
            </p>
            <button
              type="button"
              onClick={() => setIsQuizModalOpen(true)}
              className="mt-6 inline-flex items-center justify-center h-12 md:h-14 px-6 gap-2 rounded-[4px] bg-white/10 text-[#f2f9eb] text-sm sm:text-base font-semibold tracking-[-0.4px] hover:bg-white/15 transition-colors"
            >
              <span>Take 2-Min Wellness Quiz |</span>
              <ArrowRightIcon className="w-4 h-4 text-[#75ba4b]" />
            </button>
          </div>

          {/* Mobile 2-Column Wrapper for Categories & Quick Links */}
          <div className="grid grid-cols-2 gap-6 lg:contents">
            <div>
              <h4 className="text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-4">
                SHOP BY CATEGORIES
              </h4>
              <ul className="space-y-3 text-sm text-white/80">
                {FOOTER_CATEGORIES.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-4">
                QUICK LINKS
              </h4>
              <ul className="space-y-3 text-sm text-white/80">
                {FOOTER_QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Customer Account */}
          <div>
            <h4 className="text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-3">
              ALREADY A CUSTOMER?
            </h4>
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="text-sm text-white underline underline-offset-4 hover:text-white/80 text-left"
            >
              Log in to your Tatsam Ayurveda account
            </button>

            <h4 className="mt-7 text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-2">
              QUALITY PROMISE
            </h4>
            <p className="text-xs leading-5 text-white/65">
              Ayurvedic Proprietary Medicines • Safe • Natural • Effective
            </p>
          </div>

          {/* Scroll to Top */}
          <div className="flex lg:flex-col items-center justify-end lg:justify-start">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="w-10 h-10 rounded-[4px] border border-white/25 bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-[#75ba4b] transition-colors"
            >
              <ArrowUpIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-6 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-4 text-xs text-white/55 text-center lg:text-left">
          <div className="space-y-1">
            <p>Copyright © 2026 Tatsam Ayurveda. All rights reserved.</p>
            <p>Tatsam Ayurveda — Rooted in Nature, Backed by Ayurveda</p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2">
            {FOOTER_LEGAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => scrollToSection(e, item.href)}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
