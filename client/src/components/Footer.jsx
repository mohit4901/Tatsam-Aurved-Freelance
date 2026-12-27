import { Headphones, Heart, MessageCircle, PhoneCall, Truck } from "lucide-react";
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
        aria-label="WhatsApp Mohit Mudgil (+91 8168884901)"
      >
        <MessageCircle className="w-3 h-3 text-[#75ba4b]" />
        <span>+91 81688 84901</span>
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
