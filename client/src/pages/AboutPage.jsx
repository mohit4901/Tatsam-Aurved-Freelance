import { Check, Leaf, MapPin, ShieldCheck } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { BRAND_ASSETS } from "../data/homepageData";

export default function AboutPage() {
  const { businessConfig, categories, navigate } = useStore();

  const legalName = businessConfig?.legalBusinessName || "TATSUM AYURVEDA";
  const gstin = businessConfig?.gstin || "06ABAFT4879K1ZN";
  const address =
    businessConfig?.registeredAddress ||
    "Makhija Colony, Near Gupta Colony, Gohana–Israna Road, Panipat, Haryana – 132103";
  const email = businessConfig?.supportEmail || "tatsumayurveda@gmail.com";
  const phone = businessConfig?.supportPhone || "+91 98963 00893";

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  return (
    <div className="bg-white py-10 md:py-16 px-4 lg:px-14">
      <div className="max-w-[1040px] mx-auto">
        <nav aria-label="Breadcrumb" className="text-xs text-[#62636c] mb-5 flex items-center gap-1.5">
          <a href="/" onClick={(e) => go(e, "/")} className="hover:text-[#1e1f24]">
            Home
          </a>
          <span>/</span>
          <span className="text-[#1e1f24] font-medium">About Tatsam Ayurved</span>
        </nav>

        <span className="inline-block px-3 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold uppercase tracking-wider">
          Rooted in Nature • Backed by Ayurveda
        </span>

        <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-[-0.5px] text-[#1e1f24]">
          About Tatsam Ayurved
        </h1>

        <p className="mt-4 text-base md:text-lg leading-7 text-[#515151]">
          Tatsam Ayurved ({legalName}) creates proprietary Ayurvedic formulations across liver care,
          gut digestion, skin &amp; allergy comfort, cardiovascular wellness, immunity, daily vitality,
          and women&apos;s balance — crafted around classical herbal ingredients clearly listed on every label.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-[8px] bg-[#f8faf6] border border-[#dce8d5]">
            <Leaf className="w-6 h-6 text-[#36851b] mb-2.5" />
            <h2 className="text-base font-bold text-[#1e1f24]">Botanical Transparency</h2>
            <p className="mt-1.5 text-sm leading-6 text-[#515151]">
              Every syrup, churna, tablet, avleh, and cream lists its core traditional herbs and recommended usage transparently.
            </p>
          </div>
          <div className="p-5 rounded-[8px] bg-[#f8faf6] border border-[#dce8d5]">
            <ShieldCheck className="w-6 h-6 text-[#36851b] mb-2.5" />
            <h2 className="text-base font-bold text-[#1e1f24]">Honest Communication</h2>
            <p className="mt-1.5 text-sm leading-6 text-[#515151]">
              We communicate formulation scope truthfully without exaggerated medical claims and recommend physician advice where appropriate.
            </p>
          </div>
          <div className="p-5 rounded-[8px] bg-[#f8faf6] border border-[#dce8d5]">
            <MapPin className="w-6 h-6 text-[#36851b] mb-2.5" />
            <h2 className="text-base font-bold text-[#1e1f24]">Panipat Dispatch &amp; Care</h2>
            <p className="mt-1.5 text-sm leading-6 text-[#515151]">
              Orders ship directly across serviceable Indian pin codes from Panipat, Haryana with WhatsApp dispatch notifications.
            </p>
          </div>
        </div>

        {/* Core Categories Internal Links */}
        <div className="mt-10 p-6 md:p-8 rounded-[8px] border border-[#e7e8ec] bg-[#fcfcfd]">
          <h2 className="text-xl font-bold text-[#1e1f24]">Our Core Wellness Categories</h2>
          <p className="mt-1.5 text-sm text-[#62636c]">
            Explore authentic formulations and curated value combos tailored to your routine:
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <a
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                onClick={(e) => go(e, `/categories/${cat.slug}`)}
                className="flex items-center gap-2 p-3 rounded-[6px] bg-white border border-[#e7e8ec] hover:border-[#75ba4b] text-sm font-semibold text-[#1e1f24]"
              >
                <Check className="w-4 h-4 text-[#36851b] shrink-0" />
                <span>{cat.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Verified Business Registration Block */}
        <div className="mt-8 p-6 rounded-[8px] border border-[#e7e8ec] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-base font-bold text-[#1e1f24]">Official Business Details</h2>
            <p className="mt-1.5 text-sm text-[#515151]">
              <strong>Marketed by:</strong> {legalName} • <strong>GSTIN:</strong> {gstin}
            </p>
            <p className="mt-1 text-sm text-[#515151]">
              <strong>Address:</strong> {address}
            </p>
            <p className="mt-1 text-sm text-[#515151]">
              <strong>Support:</strong> {email} • {phone}
            </p>
          </div>
          <img
            src={BRAND_ASSETS.logo}
            alt="Tatsam Ayurved Logo"
            className="h-14 w-auto object-contain shrink-0"
          />
        </div>
      </div>
    </div>
  );
}
