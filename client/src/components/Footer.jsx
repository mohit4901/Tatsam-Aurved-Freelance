import { Headphones, Instagram, PhoneCall, Truck } from "lucide-react";
import {
  BRAND_ASSETS,
  FOOTER_CATEGORIES,
  FOOTER_LEGAL_LINKS,
  FOOTER_QUICK_LINKS,
} from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon, ArrowUpIcon } from "./Icons";

export default function Footer() {
  const { navigate, businessConfig, user, setIsAuthModalOpen } = useStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const freeThreshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
  const supportHours =
    businessConfig?.supportHours || "Monday to Saturday, 10 am to 6 pm";

  return (
    <footer className="w-full bg-[#1e1f24] text-white pt-10 md:pt-14 pb-24 lg:pb-8 px-4 lg:px-14">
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
                On Orders Above ₹{freeThreshold}
              </p>
            </div>
          </div>

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-semibold text-white">
                Customer Support
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5">
                {supportHours}
              </p>
            </div>
          </div>

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm md:text-base font-semibold text-white">
                Contact Us
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5">
                {businessConfig?.supportEmail || "View contact & grievance details"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/contact")}
              aria-label="Contact Tatsam Ayurved"
              className="w-10 h-10 shrink-0 rounded-[4px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.9fr_0.9fr_1fr_auto] gap-8 lg:gap-10 pb-12 border-b border-white/10">
          <div>
            <div className="inline-block bg-white rounded-[6px] px-3 py-2">
              <img
                src={BRAND_ASSETS.logo}
                alt="Tatsam Ayurved"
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
              Tatsam Ayurved brings authentic Ayurvedic proprietary remedies
              spanning liver care, digestive health, skin relief, heart
              wellness, daily immunity, and women&apos;s care.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="inline-flex items-center justify-center h-12 md:h-14 px-6 gap-2 rounded-[4px] bg-white/10 text-[#f2f9eb] text-sm sm:text-base font-semibold tracking-[-0.4px] hover:bg-white/15 transition-colors"
              >
                <span>Browse All Remedies |</span>
                <ArrowRightIcon className="w-4 h-4 text-[#75ba4b]" />
              </button>
              <a
                href={
                  businessConfig?.instagram ||
                  "https://www.instagram.com/tatsum_ayurveda_official/"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Tatsum Ayurveda on Instagram"
                className="inline-flex items-center justify-center h-12 md:h-14 px-4 gap-2 rounded-[4px] border border-white/15 bg-white/[0.06] text-white text-sm font-semibold hover:bg-white/15 transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#e1306c]" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 lg:contents">
            <div>
              <h4 className="text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-4">
                SHOP BY CATEGORIES
              </h4>
              <ul className="space-y-3 text-sm text-white/80">
                {FOOTER_CATEGORIES.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.path}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          navigate(link.path);
                        }
                      }}
                      className="hover:text-white transition-colors text-left inline-block"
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
                      href={link.path}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                          e.preventDefault();
                          navigate(link.path);
                        }
                      }}
                      className="hover:text-white transition-colors text-left inline-block"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-3">
              ALREADY A CUSTOMER?
            </h4>
            <button
              type="button"
              onClick={() => (user ? navigate("/account") : setIsAuthModalOpen(true))}
              className="text-sm text-white underline underline-offset-4 hover:text-white/80 text-left"
            >
              {user ? `Manage Account (${user.name})` : "Log in / Register account"}
            </button>

            <h4 className="mt-7 text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-2">
              CUSTOMER ORDERS
            </h4>
            <a
              href="/orders"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  navigate("/orders");
                }
              }}
              className="text-sm text-[#75ba4b] underline underline-offset-4 hover:opacity-85 text-left inline-block"
            >
              Track &amp; View Orders
            </a>

            <h4 className="mt-7 text-xs font-semibold tracking-[0.8px] text-white/50 uppercase mb-3">
              POLICIES &amp; TRUST
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <li key={`side-${item.label}`}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        navigate(item.path);
                      }
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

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
            <p>Copyright © {new Date().getFullYear()} Tatsam Ayurveda. All rights reserved.</p>
            <p>
              Marketed by: {businessConfig?.legalBusinessName || "TATSUM AYURVEDA"}
              {businessConfig?.tradeName &&
              businessConfig.tradeName !== businessConfig?.legalBusinessName
                ? ` (Trade Name: ${businessConfig.tradeName})`
                : ""}
              {businessConfig?.gstin ? ` • GSTIN: ${businessConfig.gstin}` : ""}
              {businessConfig?.cin ? ` • CIN: ${businessConfig.cin}` : ""}
              {" — "}
              {businessConfig?.registeredAddress ||
                "Makhija Colony, Near Gupta Colony, Gohana–Israna Road, Panipat, Haryana – 132103"}
            </p>
            <p>
              Contact: {businessConfig?.supportPhone || "+91 98963 00893"} | Email:{" "}
              {businessConfig?.supportEmail || "tatsumayurveda@gmail.com"} | Website:{" "}
              {businessConfig?.website || "www.tatsumayurveda.com"} |{" "}
              <a
                href={
                  businessConfig?.instagram ||
                  "https://www.instagram.com/tatsum_ayurveda_official/"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/80 hover:text-white underline underline-offset-2"
              >
                Instagram
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2">
            {FOOTER_LEGAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    navigate(item.path);
                  }
                }}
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
