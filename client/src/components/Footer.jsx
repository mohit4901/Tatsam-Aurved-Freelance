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

// Developer WhatsApp contact for website inquiries (set VITE_DEV_WHATSAPP in env or fill digits e.g. "9198XXXXXXXX")
const DEVELOPER_WHATSAPP = (import.meta.env.VITE_DEV_WHATSAPP || "").replace(/\D/g, "");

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

  const devWaHref = DEVELOPER_WHATSAPP
    ? `https://wa.me/${DEVELOPER_WHATSAPP}?text=${encodeURIComponent(
        "Hi Mohit, I saw the Tatsam Ayurveda website and would like to inquire about getting a website built."
      )}`
    : "";

  const developerCredit = (
    <span className="mrf-dev">
      <span>•</span>
      <span className="inline-flex items-center gap-1">
        Made with <Heart className="w-3 h-3 fill-[#e1306c] text-[#e1306c]" /> by{" "}
        <strong className="text-[#eef1e6] font-semibold">Mohit Mudgil</strong>
      </span>
      {devWaHref ? (
        <a
          href={devWaHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mrf-dev-wa"
          aria-label="WhatsApp Mohit Mudgil for website development inquiry"
        >
          <MessageCircle className="w-3 h-3 text-[#75ba4b]" />
          <span>Build Your Site (WhatsApp)</span>
        </a>
      ) : null}
    </span>
  );

  return (
    <footer className="w-full bg-[#1e1f24] pb-16 lg:pb-0">
      {/* Preserved Top 3 Service Cards */}
      <div className="w-full bg-[#1e1f24] px-4 lg:px-14 py-6 md:py-8">
        <div className="max-w-[1358px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-4 md:p-5 flex items-center gap-4">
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

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-4 md:p-5 flex items-center gap-4">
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

          <div className="bg-white/[0.06] border border-white/10 rounded-[6px] p-4 md:p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[#75ba4b]/15 text-[#75ba4b] flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm md:text-base font-semibold text-white">
                Contact Us
              </h3>
              <p className="text-xs md:text-sm text-white/65 mt-0.5 truncate">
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
