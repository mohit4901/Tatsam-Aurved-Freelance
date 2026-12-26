export const COINS_PER_RUPEE = 10;

export function calculateCoinsEarned(amount) {
  const clean = Math.max(0, Number(amount) || 0);
  if (clean <= 0) return 0;
  return (Math.floor(clean / 1000) + 1) * 100;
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
