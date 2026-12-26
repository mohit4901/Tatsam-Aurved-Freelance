import { calculateCoinsEarned } from "../utils/coins";

export function GoldCoinIcon({ className = "w-3.5 h-3.5 shrink-0" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="7.4" fill="#FDE047" stroke="#EAB308" strokeWidth="0.9" />
      <path d="M12 8.2v7.6M8.2 12h7.6" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export default function EarnCoinsBadge({ amount, coins, suffix = "", size = "sm" }) {
  const value = coins ?? calculateCoinsEarned(amount);
  if (!value || value <= 0) return null;
  const isMd = size === "md";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#eef0e6] shrink-0 whitespace-nowrap w-fit ${
        isMd ? "px-3.5 py-1.5 text-xs sm:text-[13px]" : "px-2.5 py-0.5 text-[10px] sm:text-[11px]"
      }`}
    >
      <span className="font-medium text-[#1e1f24]">Earn</span>
      <GoldCoinIcon className={isMd ? "w-4 h-4 shrink-0" : "w-3.5 h-3.5 shrink-0"} />
      <span className="font-bold text-[#3f5514]">{value}</span>
      <span className="font-medium text-[#3f5514]">Coins</span>
      {suffix && <span className="text-[#515151] font-normal ml-0.5">{suffix}</span>}
    </span>
  );
}
