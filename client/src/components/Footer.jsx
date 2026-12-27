import { Headphones, Heart, PhoneCall, Truck } from "lucide-react";
import {
  BRAND_ASSETS,
  FOOTER_CATEGORIES,
  FOOTER_LEGAL_LINKS,
  FOOTER_QUICK_LINKS,
} from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { ArrowRightIcon } from "./Icons";
import MeadowRiseFooter from "./MeadowRiseFooter";

// Developer WhatsApp contact for website inquiries (Mohit Mudgil)
const DEVELOPER_WHATSAPP = "918168884901";

export default function Footer() {
  const { navigate, businessConfig } = useStore();

  const freeThreshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;
  const supportHours =
    businessConfig?.supportHours || "Monday to Saturday, 10 am to 6 pm";
  const instagramUrl =
    businessConfig?.instagram || "https://www.instagram.com/tatsum_ayurveda_official/";

  const columns = [
    {
      title: "Categories",
      links: FOOTER_CATEGORIES.map((c) => ({ label: c.label, href: c.path })),
    },
    {
      title: "Quick Links",
      links: FOOTER_QUICK_LINKS.map((q) => ({ label: q.label, href: q.path })),
    },
    {
      title: "Policies & Trust",
      links: FOOTER_LEGAL_LINKS.map((p) => ({ label: p.label, href: p.path })),
    },
  ];

  const devWaHref = `https://wa.me/${DEVELOPER_WHATSAPP}?text=${encodeURIComponent(
    "Hi Mohit, I saw the Tatsam Ayurveda website and would like to inquire about getting a website built."
  )}`;

  const developerCredit = (
    <span className="mrf-dev">
      <span>•</span>
      <span className="inline-flex items-center gap-1">
        Made with <Heart className="w-3 h-3 fill-[#e1306c] text-[#e1306c]" /> by{" "}
        <a
          href={devWaHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#eef1e6] font-semibold underline decoration-[#75ba4b]/60 underline-offset-2 hover:text-white transition-colors"
          aria-label="WhatsApp Mohit Mudgil for website development inquiry"
        >
          Mohit Mudgil
        </a>
      </span>
      <a
        href={devWaHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mrf-dev-wa"
        title="Chat on WhatsApp"
        aria-label="WhatsApp Mohit Mudgil for website development inquiry"
      >
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#75ba4b]" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2Zm5.8 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.14.11-1.84-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.18-.2.74-.86.94-1.16.2-.3.39-.25.66-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.13.07.72-.17 1.4Z" />
        </svg>
      </a>
    </span>
  );

  return (
    <footer className="w-full bg-[#253019] pb-16 lg:pb-0">
      {/* Preserved Top 3 Service Cards — Light Meadow Theme & Compact on Mobile */}
      <div className="w-full bg-[#f4f4ef] border-t border-[#e3e7dc] px-3 sm:px-4 lg:px-14 pt-4 pb-2 md:pt-7 md:pb-3">
        <div className="max-w-[1358px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
          <div className="bg-white/90 border border-[#dde2d5] rounded-[8px] px-3 py-2.5 md:p-4 flex items-center gap-3 shadow-[0_1px_4px_rgba(37,48,25,0.04)]">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-[6px] bg-[#edf4e5] text-[#36851b] flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13px] md:text-[15px] font-semibold text-[#15240e] leading-tight">
                Free Shipping
              </h3>
              <p className="text-[11px] md:text-[13px] text-[#535d49] leading-tight mt-0.5">
                On Orders Above ₹{freeThreshold}
              </p>
            </div>
          </div>

          <div className="bg-white/90 border border-[#dde2d5] rounded-[8px] px-3 py-2.5 md:p-4 flex items-center gap-3 shadow-[0_1px_4px_rgba(37,48,25,0.04)]">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-[6px] bg-[#edf4e5] text-[#36851b] flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13px] md:text-[15px] font-semibold text-[#15240e] leading-tight">
                Customer Support
              </h3>
              <p className="text-[11px] md:text-[13px] text-[#535d49] leading-tight mt-0.5 truncate">
                {supportHours}
              </p>
            </div>
          </div>

          <div className="bg-white/90 border border-[#dde2d5] rounded-[8px] px-3 py-2.5 md:p-4 flex items-center gap-3 shadow-[0_1px_4px_rgba(37,48,25,0.04)]">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-[6px] bg-[#edf4e5] text-[#36851b] flex items-center justify-center shrink-0">
              <PhoneCall className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[13px] md:text-[15px] font-semibold text-[#15240e] leading-tight">
                Contact Us
              </h3>
              <p className="text-[11px] md:text-[13px] text-[#535d49] leading-tight mt-0.5 truncate">
                {businessConfig?.supportEmail || "View contact & grievance details"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/contact")}
              aria-label="Contact Tatsam Ayurved"
              className="w-8 h-8 md:w-9 md:h-9 shrink-0 rounded-[6px] bg-[#edf4e5] hover:bg-[#dce9ce] flex items-center justify-center text-[#253019] transition-colors"
            >
              <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Meadow Rise Animated Hills Footer */}
      <MeadowRiseFooter
        name="Tatsam Ayurved"
        brandHref="/"
        logo={
          <span className="inline-block bg-white rounded-[6px] px-2.5 py-1.5">
            <img
              src={BRAND_ASSETS.logo}
              alt="Tatsam Ayurved"
              width={460}
              height={339}
              loading="lazy"
              decoding="async"
              className="h-9 w-auto object-contain"
            />
          </span>
        }
        heading={"Rooted in nature.\nBacked by *Ayurveda.*"}
        subheading="Authentic proprietary remedies crafted for everyday wellness across India."
        cta={{ label: "Browse All Remedies", href: "/shop" }}
        tagline="Tatsam Ayurved brings authentic Ayurvedic proprietary remedies spanning liver care, digestive health, skin relief, heart wellness, daily immunity, vitality, and women's care."
        columns={columns}
        socialTitle="Social"
        socials={[
          { icon: "instagram", href: instagramUrl, label: "Follow Tatsum Ayurveda on Instagram" },
        ]}
        copyright={`© ${new Date().getFullYear()} Tatsam Ayurveda. All rights reserved.`}
        developerCredit={developerCredit}
        legal={FOOTER_LEGAL_LINKS.slice(0, 4).map((item) => ({
          label: item.label,
          href: item.path,
        }))}
        preset="meadow"
        height="auto"
        heroHeight="clamp(250px, 32svh, 350px)"
        maxWidth="1358px"
        onNavigate={navigate}
      />
    </footer>
  );
}
