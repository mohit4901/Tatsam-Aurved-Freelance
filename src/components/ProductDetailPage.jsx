import { useState } from "react";
import {
  Check,
  ChevronLeft,
  Info,
  Leaf,
  Minus,
  Plus,
  Truck,
} from "lucide-react";
import { CUSTOMER_STORIES, PRODUCTS } from "../data/homepageData";
import { useStore } from "../context/StoreContext";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  StarRatingIcon,
  VerifiedBadgeIcon,
} from "./Icons";

const ACCORDION_KEYS = ["Benefits", "How to use", "Recommended", "Description"];
const CHART_DAYS = ["Day 0", "Day 28", "Day 56", "Day 84"];

function EfficacyChartCard({ chart }) {
  const [activeDayIdx, setActiveDayIdx] = useState(3);

  const width = 460;
  const height = 180;
  const padL = 36;
  const padR = 46;
  const padT = 22;
  const padB = 20;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const maxY = 270;
  const minY = 0;

  const toXY = (val, idx) => {
    const x = padL + (idx / 3) * innerW;
    const y = padT + innerH - ((val - minY) / (maxY - minY)) * innerH;
    return [x, y];
  };

  const mainCoords = chart.points.map((v, i) => toXY(v, i));
  const baseCoords = chart.baseline.map((v, i) => toXY(v, i));

  const mainPath = mainCoords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const basePath = baseCoords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${mainPath} L${mainCoords[3][0].toFixed(1)},${(
    padT + innerH
  ).toFixed(1)} L${mainCoords[0][0].toFixed(1)},${(padT + innerH).toFixed(
    1
  )} Z`;

  const activeMain = mainCoords[activeDayIdx];
  const activeBase = baseCoords[activeDayIdx];

  return (
    <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-5 md:p-7 shadow-[0_4px_16px_rgba(30,31,36,0.03)]">
      <span className="inline-block px-2.5 py-1 rounded-[4px] bg-[#75ba4b] text-white text-[11px] font-semibold uppercase tracking-[0.8px]">
        {chart.badge}
      </span>

      <h3 className="mt-3 text-xl md:text-2xl font-bold tracking-[-0.4px] text-[#1e1f24]">
        {chart.title}
      </h3>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-sm font-semibold text-[#1e1f24]">
        <span>{chart.metricLabel}</span>
        <Info className="w-4 h-4 text-[#62636c]" />
      </div>

      {/* SVG Line + Area Chart */}
      <div className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={chart.title}
        >
          <defs>
            <linearGradient id={`grad-${chart.badge}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9aa0a6" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#9aa0a6" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 135, 270].map((tick) => {
            const [, y] = toXY(tick, 0);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="#e7e8ec"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#80828d"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Shaded area */}
          <path d={areaPath} fill={`url(#grad-${chart.badge})`} />

          {/* Baseline line */}
          <path
            d={basePath}
            fill="none"
            stroke="#9aa0a6"
            strokeWidth="2"
          />

          {/* Main Tatsam Formula line */}
          <path
            d={mainPath}
            fill="none"
            stroke="#75ba4b"
            strokeWidth="2.5"
          />

          {/* Data Nodes */}
          {mainCoords.map(([x, y], i) => (
            <circle
              key={`m-${i}`}
              cx={x}
              cy={y}
              r={i === activeDayIdx ? 4.5 : 3.5}
              fill="#ffffff"
              stroke="#75ba4b"
              strokeWidth="2"
            />
          ))}
          {baseCoords.map(([x, y], i) => (
            <circle
              key={`b-${i}`}
              cx={x}
              cy={y}
              r={i === activeDayIdx ? 4 : 3}
              fill="#ffffff"
              stroke="#9aa0a6"
              strokeWidth="2"
            />
          ))}

          {/* Active Point Value Pills */}
          <g>
            <rect
              x={activeMain[0] + 6}
              y={activeMain[1] - 11}
              width="38"
              height="18"
              rx="3"
              fill="#75ba4b"
            />
            <text
              x={activeMain[0] + 25}
              y={activeMain[1] + 2}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#ffffff"
            >
              {chart.points[activeDayIdx]}
            </text>
          </g>
          <g>
            <rect
              x={activeBase[0] + 6}
              y={activeBase[1] - 7}
              width="38"
              height="18"
              rx="3"
              fill="#9aa0a6"
            />
            <text
              x={activeBase[0] + 25}
              y={activeBase[1] + 6}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#ffffff"
            >
              {chart.baseline[activeDayIdx]}
            </text>
          </g>
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-center gap-6 text-xs text-[#515151]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-5 h-1 rounded-full bg-[#75ba4b]" />
          <span>{chart.seriesLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-5 h-1 rounded-full bg-[#9aa0a6]" />
          <span>Baseline</span>
        </div>
      </div>

      {/* Interactive Day Selector Buttons */}
      <div className="mt-4 grid grid-cols-4 border border-[#d8d9e0] rounded-[4px] overflow-hidden text-xs font-medium">
        {CHART_DAYS.map((day, idx) => {
          const isSelected = idx === activeDayIdx;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setActiveDayIdx(idx)}
              className={`py-2.5 text-center border-r border-[#d8d9e0] last:border-r-0 transition-colors ${
                isSelected
                  ? "bg-[#75ba4b] text-white font-semibold"
                  : "bg-white text-[#515151] hover:bg-[#f9f9fb]"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-xs md:text-sm text-[#515151]">
        {chart.summary}
      </p>
    </div>
  );
}

export default function ProductDetailPage({ product }) {
  const {
    goHome,
    openProduct,
    addToCart,
    incrementQty,
    decrementQty,
    getItemQty,
    setIsCartOpen,
  } = useStore();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [pincode, setPincode] = useState("127306");
  const [deliveryText, setDeliveryText] = useState("Delivery by Mon, 21 Dec");
  const [openAccordion, setOpenAccordion] = useState("Benefits");
  const [activeStoryIdx, setActiveStoryIdx] = useState(() => {
    const match = CUSTOMER_STORIES.findIndex((s) => s.productId === product.id);
    return match >= 0 ? match : 0;
  });
  const [expandedHerb, setExpandedHerb] = useState(null);
  const [localQty, setLocalQty] = useState(1);

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const currentVariant =
    product.variants?.[selectedVariantIdx] || {
      label: product.size,
      price: product.price,
      mrp: product.mrp,
    };
  const discountPct = Math.round(
    ((currentVariant.mrp - currentVariant.price) / currentVariant.mrp) * 100
  );

  const cartQty = getItemQty(product.id);
  const activeStory = CUSTOMER_STORIES[activeStoryIdx];
  const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (clean.length >= 6) {
      setDeliveryText(`Delivery by Mon, 21 Dec to ${clean}`);
    } else {
      setDeliveryText("Please enter a valid 6-digit pincode");
    }
  };

  const handleBuyNow = () => {
    const productWithVariant = {
      ...product,
      size: currentVariant.label,
      price: currentVariant.price,
      mrp: currentVariant.mrp,
    };
    const countToAdd = cartQty > 0 ? 1 : localQty;
    for (let i = 0; i < countToAdd; i += 1) {
      addToCart(productWithVariant);
    }
    setIsCartOpen(true);
  };

  return (
    <div className="bg-white pb-24">
      {/* Breadcrumb & Back */}
      <div className="max-w-[1358px] mx-auto px-4 lg:px-14 pt-5 pb-3 flex items-center justify-between gap-4 border-b border-[#efefef]">
        <button
          type="button"
          onClick={() => goHome()}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1e1f24] hover:text-[#36851b] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <div className="text-xs text-[#62636c] hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goHome()}
            className="hover:text-[#1e1f24]"
          >
            Home
          </button>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-[#1e1f24] font-medium truncate max-w-[240px]">
            {product.title}
          </span>
        </div>
      </div>

      {/* Top Product Hero Section */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-12 items-start">
        {/* Left: Product Gallery + Thumbnails */}
        <div>
          <div className="aspect-square w-full rounded-[8px] bg-[#f8faf6] border border-[#efefef] flex items-center justify-center p-6 md:p-10 overflow-hidden">
            <img
              key={`${product.id}-${activeImageIdx}`}
              src={gallery[activeImageIdx] || product.image}
              alt={product.title}
              className="animate-spotlight-in max-h-full max-w-full object-contain mix-blend-multiply"
            />
          </div>

          {/* Thumbnail Strip */}
          <div className="mt-4 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {gallery.map((imgUrl, idx) => {
              const isSelected = idx === activeImageIdx;
              return (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 h-16 md:w-20 md:h-20 shrink-0 rounded-[6px] bg-[#f8faf6] p-1.5 overflow-hidden border-2 transition-all ${
                    isSelected
                      ? "border-[#1e1f24]"
                      : "border-[#e7e8ec] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.title} view ${idx + 1}`}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Product Info, Variants, Delivery & Accordions */}
        <div>
          <h1 className="text-[24px] leading-[30px] md:text-[32px] md:leading-[40px] font-bold tracking-[-0.4px] text-[#1e1f24]">
            {product.title}
          </h1>

          {/* Price + MRP + Discount */}
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold text-[#1e1f24]">
              ₹{currentVariant.price}
            </span>
            <span className="text-base line-through text-[#80828d]">
              ₹{currentVariant.mrp}
            </span>
            <span className="text-sm font-semibold text-[#36851b]">
              {discountPct}%
            </span>
          </div>

          {/* Rating + Verified */}
          <div className="mt-2.5 flex items-center gap-1.5 text-sm text-[#62636c]">
            <div className="flex items-center gap-0.5">
              {[0, 1, 2, 3, 4].map((s) => (
                <StarRatingIcon key={s} className="w-4 h-4" />
              ))}
            </div>
            <span>({product.reviews})</span>
            <VerifiedBadgeIcon className="w-4 h-4 ml-1" />
            <span className="text-[#1e1f24] font-medium">Verified</span>
          </div>

          {/* 5 Feature Checkmark Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {product.badges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#eff0f3] text-xs md:text-sm font-medium text-[#1e1f24]"
              >
                <Check className="w-3.5 h-3.5 text-[#36851b] stroke-[2.4]" />
                <span>{badge}</span>
              </span>
            ))}
          </div>

          {/* Pack / Size Selector */}
          <div className="mt-6 flex flex-wrap gap-3">
            {product.variants.map((variant, idx) => {
              const isSelected = idx === selectedVariantIdx;
              return (
                <button
                  key={variant.label}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`relative min-w-[110px] px-4 py-3 rounded-[6px] text-center border transition-all ${
                    isSelected
                      ? "bg-[#1e1f24] text-white border-[#1e1f24]"
                      : "bg-white text-[#1e1f24] border-[#d8d9e0] hover:border-[#1e1f24]"
                  }`}
                >
                  {variant.bestDeal && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-[3px] bg-[#36851b] text-white text-[10px] font-semibold whitespace-nowrap">
                      Best Deal
                    </span>
                  )}
                  <p className="text-xs font-bold">{variant.label}</p>
                  <p
                    className={`mt-1 text-xs ${
                      isSelected ? "text-white/80" : "text-[#62636c]"
                    }`}
                  >
                    ₹{variant.price}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Check Delivery Date */}
          <div className="mt-7">
            <p className="text-sm font-bold text-[#1e1f24] mb-2.5">
              Check Delivery Date
            </p>
            <form
              onSubmit={handleCheckPincode}
              className="flex items-center border border-[#d8d9e0] rounded-[4px] overflow-hidden focus-within:border-[#1e1f24]"
            >
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode"
                className="flex-1 h-11 px-4 text-sm text-[#1e1f24] outline-none"
              />
              <button
                type="submit"
                className="h-11 px-5 text-sm font-semibold text-[#1e1f24] hover:bg-[#f5f5f5] transition-colors"
              >
                Check
              </button>
            </form>
            <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-[#1e1f24]">
              <Truck className="w-4 h-4 text-[#36851b]" />
              <span>{deliveryText}</span>
            </div>
          </div>

          {/* Product Details Accordions (Benefits, How to use, Recommended, Description) */}
          <div className="mt-7 border-t border-[#efefef] divide-y divide-[#efefef]">
            {ACCORDION_KEYS.map((key) => {
              const isOpen = openAccordion === key;
              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : key)}
                    className="w-full py-4 flex items-center justify-between text-left text-sm md:text-base font-medium text-[#1e1f24] hover:text-[#36851b] transition-colors"
                  >
                    <span>{key}</span>
                    <span className="text-[#36851b]">
                      {isOpen ? (
                        <Minus className="w-4 h-4 stroke-[2]" />
                      ) : (
                        <Plus className="w-4 h-4 stroke-[2]" />
                      )}
                    </span>
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 pb-4"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden text-sm leading-6 text-[#515151]">
                      {product.accordions[key]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Band */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8 md:py-12">
        <div className="border border-[#d8d9e0] rounded-[8px] p-6 md:p-10 bg-white">
          <span className="inline-block px-2.5 py-1 rounded-[4px] bg-[#75ba4b] text-white text-[11px] font-semibold uppercase tracking-[1px]">
            TESTIMONIALS
          </span>
          <h2 className="mt-3 text-[26px] leading-[32px] md:text-[42px] md:leading-[50px] font-bold tracking-[-0.4px] text-[#1e1f24]">
            Real People. Real Wellness Results.
          </h2>

          {/* Clean 3-Avatar Switcher */}
          <div className="mt-6 flex items-center justify-center gap-3 md:gap-4">
            <button
              type="button"
              onClick={() =>
                setActiveStoryIdx(
                  (activeStoryIdx - 1 + CUSTOMER_STORIES.length) %
                    CUSTOMER_STORIES.length
                )
              }
              className="w-9 h-9 rounded-[4px] border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24] hover:border-[#1e1f24]"
              aria-label="Previous testimonial"
            >
              <ArrowLeftIcon className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              {[-1, 0, 1].map((offset) => {
                const idx =
                  (activeStoryIdx + offset + CUSTOMER_STORIES.length) %
                  CUSTOMER_STORIES.length;
                const st = CUSTOMER_STORIES[idx];
                const isSelected = offset === 0;
                return (
                  <button
                    key={`${st.id}-${offset}`}
                    type="button"
                    onClick={() => setActiveStoryIdx(idx)}
                    style={{ backgroundColor: st.avatarColor }}
                    className={`rounded-full text-white font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? "w-14 h-14 text-base ring-2 ring-[#1e1f24] ring-offset-2"
                        : "w-11 h-11 text-xs opacity-60 hover:opacity-95"
                    }`}
                  >
                    {st.initials}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveStoryIdx((activeStoryIdx + 1) % CUSTOMER_STORIES.length)
              }
              className="w-9 h-9 rounded-[4px] border border-[#d8d9e0] flex items-center justify-center text-[#1e1f24] hover:border-[#1e1f24]"
              aria-label="Next testimonial"
            >
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>

          <div
            key={activeStory.id}
            className="animate-fade-slide mt-6 max-w-[780px] mx-auto bg-[#f9f9fb] border border-[#efefef] rounded-[8px] p-5 md:p-7 text-center"
          >
            <div className="flex items-center justify-center gap-1 mb-2">
              {[0, 1, 2, 3, 4].map((s) => (
                <StarRatingIcon key={s} className="w-4 h-4" />
              ))}
            </div>
            <p className="text-sm md:text-lg leading-6 md:leading-7 text-[#1e1f24]">
              &ldquo;{activeStory.quote}&rdquo;
            </p>
            <p className="mt-3 text-xs md:text-sm font-semibold text-[#36851b]">
              {activeStory.name} • {activeStory.location} • {activeStory.duration}
            </p>
          </div>
        </div>
      </section>

      {/* Clinical / Efficacy Interactive Charts */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {product.efficacyCharts.map((chart) => (
            <EfficacyChartCard key={chart.badge} chart={chart} />
          ))}
        </div>
      </section>

      {/* Natural Ingredients Section */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8 md:py-12">
        <h2 className="text-[26px] leading-[32px] md:text-[40px] md:leading-[48px] font-bold tracking-[-0.4px] text-[#1e1f24] mb-6 md:mb-8">
          Natural Ingredients which actually work
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {product.ingredients.map((herb) => {
            const isExpanded = expandedHerb === herb.name;
            return (
              <div
                key={herb.name}
                className="flex flex-col rounded-[8px] border border-[#e7e8ec] bg-white overflow-hidden"
              >
                <div
                  style={{ backgroundColor: herb.color }}
                  className="relative aspect-[4/3] w-full flex flex-col items-center justify-center p-4 text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-white/85 shadow-sm flex items-center justify-center text-[#36851b] mb-2">
                    <Leaf className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-semibold text-[#2f661b] uppercase tracking-wider">
                    {herb.role}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedHerb(isExpanded ? null : herb.name)
                    }
                    aria-label={`Toggle ${herb.name} details`}
                    className="absolute right-3 bottom-3 w-8 h-8 rounded-[4px] bg-white shadow-sm border border-[#e7e8ec] flex items-center justify-center text-[#1e1f24] hover:border-[#75ba4b]"
                  >
                    {isExpanded ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="p-3.5">
                  <p className="text-sm md:text-base font-semibold text-[#1e1f24]">
                    {herb.name}
                  </p>
                  {isExpanded && (
                    <p className="animate-fade-slide mt-2 text-xs leading-5 text-[#515151]">
                      {herb.detail}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Tatsam Remedies */}
      <section className="max-w-[1358px] mx-auto px-4 lg:px-14 py-8">
        <h2 className="text-xl md:text-2xl font-bold text-[#1e1f24] mb-5">
          Explore More Tatsam Remedies
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedProducts.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => openProduct(rel.id)}
              className="text-left bg-white border border-[#e7e8ec] rounded-[8px] p-3.5 hover:border-[#75ba4b] transition-colors flex flex-col"
            >
              <div className="h-36 w-full rounded-[6px] bg-[#f8faf6] flex items-center justify-center p-2 mb-3">
                <img
                  src={rel.image}
                  alt={rel.title}
                  className="max-h-full max-w-full object-contain mix-blend-multiply"
                />
              </div>
              <span className="text-[11px] font-semibold text-[#36851b] uppercase">
                {rel.category}
              </span>
              <p className="mt-1 text-sm font-bold text-[#1e1f24] line-clamp-2">
                {rel.title}
              </p>
              <p className="mt-auto pt-2 text-sm font-bold text-[#1e1f24]">
                ₹{rel.price}{" "}
                <span className="text-xs font-normal line-through text-[#80828d]">
                  ₹{rel.mrp}
                </span>
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Sticky Bottom Buy Now Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#d8d9e0] shadow-[0_-6px_20px_rgba(0,0,0,0.08)] px-4 lg:px-14 py-3">
        <div className="max-w-[1358px] mx-auto flex items-center justify-between gap-4">
          <div className="hidden md:flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[4px] bg-[#f8faf6] border border-[#efefef] p-1 shrink-0">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <p className="text-sm font-bold text-[#1e1f24] truncate">
              {product.title}
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="h-12 w-32 border border-[#d8d9e0] rounded-[4px] flex items-center justify-between px-3 text-base font-semibold text-[#1e1f24]">
              <button
                type="button"
                onClick={() =>
                  cartQty > 0
                    ? decrementQty(product.id)
                    : setLocalQty((q) => Math.max(1, q - 1))
                }
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span>{cartQty > 0 ? cartQty : localQty}</span>
              <button
                type="button"
                onClick={() =>
                  cartQty > 0
                    ? incrementQty(product.id)
                    : setLocalQty((q) => q + 1)
                }
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 md:w-52 h-12 rounded-[4px] bg-[#75ba4b] text-white text-sm sm:text-base font-semibold hover:opacity-90 transition-opacity"
            >
              Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
