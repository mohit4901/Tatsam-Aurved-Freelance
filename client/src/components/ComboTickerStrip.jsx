import { Sparkles } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function ComboTickerStrip() {
  const { products, navigate } = useStore();

  const combos = products.filter((p) => p.isCombo && p.isActive !== false);
  const tickerItems =
    combos.length > 0
      ? combos.map((c) => ({
          slug: c.slug,
          label: c.name.split("—")[0].split("(")[0].trim(),
          highlight:
            c.comboHighlight ||
            (c.regularPrice > c.salePrice
              ? `Save ₹${c.regularPrice - c.salePrice}`
              : "Combo Pack"),
          salePrice: c.salePrice,
          discount: c.discountPercentage,
        }))
      : [
          {
            slug: "",
            label: "Liver & Digestive Reset Combo",
            highlight: "Save ₹299",
            salePrice: 799,
            discount: 27,
          },
          {
            slug: "",
            label: "AllerZen 3-Step Skin Care Kit",
            highlight: "Save ₹2,100",
            salePrice: 2399,
            discount: 47,
          },
          {
            slug: "",
            label: "LUCO-21 Women's Wellness Trio",
            highlight: "Save ₹2,599",
            salePrice: 2200,
            discount: 54,
          },
          {
            slug: "",
            label: "Purush Ratna Vitality Combo",
            highlight: "Save ₹3,700",
            salePrice: 6199,
            discount: 37,
          },
          {
            slug: "",
            label: "Healthy Heart Cardex Forte Combo",
            highlight: "Save ₹1,900",
            salePrice: 1899,
            discount: 50,
          },
        ];

  const repeated = [...tickerItems, ...tickerItems];

  return (
    <div
      className="w-full max-w-full bg-[#16340c] text-white border-b border-[#274e18] py-1.5 overflow-hidden select-none"
      role="region"
      aria-label="Featured Ayurvedic Value Combos"
    >
      <div
        key={tickerItems.length}
        className="animate-marquee-slow items-center"
      >
        {repeated.map((item, idx) => (
          <button
            key={`${item.slug || item.label}-${idx}`}
            type="button"
            onClick={() =>
              navigate(item.slug ? `/products/${item.slug}` : "/shop?category=combos")
            }
            className="inline-flex items-center gap-1.5 sm:gap-2 pr-6 sm:pr-8 text-[11px] sm:text-xs whitespace-nowrap shrink-0 hover:text-[#ffd816] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-[3px] bg-[#ffd816] text-[#1e1f24] text-[9px] sm:text-[10px] font-bold uppercase tracking-wide shrink-0">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Combo</span>
            </span>
            <span className="font-semibold text-white">{item.label}</span>
            <span className="text-[#a8e27f] font-semibold">
              ₹{item.salePrice} • {item.highlight}
            </span>
            <span className="text-white/35 pl-1 sm:pl-2">✦</span>
          </button>
        ))}
      </div>
    </div>
  );
}
