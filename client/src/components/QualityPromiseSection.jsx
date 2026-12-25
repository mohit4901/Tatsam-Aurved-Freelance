import { ShieldCheck } from "lucide-react";
import { BRAND_ASSETS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";

function MortarBackedIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" aria-hidden="true">
      <path d="M12 24h24c0 7-5.5 13-12 13s-12-6-12-13z" stroke="#2f661b" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M17 37h14M28 24l7-10" stroke="#2f661b" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M18 17c0-4 4-6 7-6s3 4 0 6c-2.5 1.8-7 1.8-7 0z" stroke="#75ba4b" strokeWidth="2" />
    </svg>
  );
}

function ProprietarySealIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r="14" stroke="#75ba4b" strokeWidth="2.2" strokeDasharray="3 3" />
      <circle cx="24" cy="24" r="10" stroke="#2f661b" strokeWidth="2.2" />
      <text x="24" y="27" textAnchor="middle" fill="#2f661b" fontSize="9" fontWeight="800" fontFamily="sans-serif">
        100%
      </text>
    </svg>
  );
}

function ClassicalLabIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" aria-hidden="true">
      <path d="M18 11h12v3l-1.5 7 7 12a3 3 0 0 1-2.6 4.5H15.1A3 3 0 0 1 12.5 33l7-12L18 14v-3z" stroke="#2f661b" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="5" stroke="#75ba4b" strokeWidth="2" />
      <path d="M29.5 18h5M32 15.5v5" stroke="#75ba4b" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MadeInBharatIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" aria-hidden="true">
      <path d="M23 7l5 4 6 2-2 6 5 5-5 6-4 11-5-5-4-9-5-4 4-6-1-6 6-4z" stroke="#2f661b" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="2.2" fill="#75ba4b" />
    </svg>
  );
}

const VALUE_PILLARS = [
  { Icon: MortarBackedIcon, top: "Ayurveda", bottom: "Backed" },
  { Icon: ProprietarySealIcon, top: "100%", bottom: "Proprietary" },
  { Icon: ClassicalLabIcon, top: "Classical", bottom: "Researched" },
  { Icon: MadeInBharatIcon, top: "Proudly", bottom: "Made In Bharat" },
];

export default function QualityPromiseSection() {
  const { navigate } = useStore();

  return (
    <section className="w-full bg-white py-8 md:py-12 px-4 lg:px-14">
      <div className="max-w-[1358px] mx-auto">
        {/* Quality Promise Banner */}
        <div className="rounded-[14px] overflow-hidden bg-gradient-to-r from-[#f6eee2] via-[#fbf6ed] to-[#efe3d0] border border-[#e7dac4] px-4 py-4 sm:px-8 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="w-full md:w-auto flex items-center gap-3 sm:gap-4 rounded-[12px] bg-gradient-to-r from-[#1d4c17] to-[#2e6b21] px-3.5 py-3 sm:px-5 sm:py-4 text-white shadow-md">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-[#ffd816] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#225824]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] sm:text-[11px] font-bold tracking-[0.7px] uppercase text-[#a8e27f]">
                Tatsam Quality Promise
              </p>
              <p className="text-xs sm:text-[15px] font-bold leading-snug text-white">
                Authentic Herbs. Transparent Labels.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="shrink-0 px-3 py-2 sm:px-4 sm:py-2.5 rounded-[8px] bg-[#ffd816] hover:bg-[#f2cb05] text-[#1e1f24] text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors"
            >
              View Products
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-5">
            {[
              {
                name: "Liv Pure DS Syrup",
                img: "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
              },
              {
                name: "AllerZen Capsules",
                img: "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797839/tatsam-ayurved/images/products/allerzen-capsule/primary.webp",
              },
              {
                name: "LUCO-21 Syrup",
                img: "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797855/tatsam-ayurved/images/products/luco-21-syrup/primary.webp",
              },
            ].map((p) => (
              <div
                key={p.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-[10px] bg-white/90 border border-[#e3d9c5] p-1.5 flex items-center justify-center shadow-xs"
              >
                <img
                  src={optimizeImageUrl(p.img, { width: 180 })}
                  alt={p.name}
                  width={72}
                  height={72}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </div>
            ))}
            <img
              src={BRAND_ASSETS.logo}
              alt="Tatsam Ayurved"
              width={100}
              height={74}
              loading="lazy"
              decoding="async"
              className="hidden sm:block h-11 w-auto object-contain opacity-90"
            />
          </div>
        </div>

        {/* 2x2 / 4-Column Soft Trust Pillars */}
        <div className="mt-4 sm:mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {VALUE_PILLARS.map(({ Icon, top, bottom }) => (
            <div
              key={`${top}-${bottom}`}
              className="rounded-[12px] bg-[#f4f7f1] border border-[#e6ede0] px-3.5 py-3.5 sm:px-5 sm:py-4 flex items-center gap-3"
            >
              <Icon />
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-medium text-[#2f3337]">
                  {top}
                </div>
                <div className="text-xs sm:text-[15px] font-bold text-[#1e1f24] mt-0.5">
                  {bottom}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
