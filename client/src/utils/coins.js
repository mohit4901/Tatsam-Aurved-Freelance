export const COINS_PER_RUPEE = 10;

export function calculateCoinsEarned(amount) {
  const clean = Math.max(0, Number(amount) || 0);
  if (clean <= 0) return 0;
  if (clean >= 10000) return 1100;
  if (clean >= 5000) return 850;
  if (clean >= 3000) return 600;
  if (clean >= 1000) return 350;
  return 60;
}

export function calculateCoinRedemption({ availableCoins = 0, subtotal = 0 } = {}) {
  const avail = Math.max(0, Math.floor(Number(availableCoins) || 0));
  const maxRupeesForOrder = Math.max(0, Math.floor(Number(subtotal) || 0) - 1);
  const maxCoinsForOrder = maxRupeesForOrder * COINS_PER_RUPEE;
  const coinsRedeemed = Math.floor(Math.min(avail, maxCoinsForOrder) / COINS_PER_RUPEE) * COINS_PER_RUPEE;
  return {
    coinsRedeemed,
    coinDiscountInr: coinsRedeemed / COINS_PER_RUPEE,
  };
}
