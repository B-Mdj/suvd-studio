export const DEPOSIT_PERCENT = 20;

export interface PriceSplit {
  deposit: number;
  balance: number;
}

/** Splits a price in whole tugrik; the two parts always add up to `price`. */
export function splitPrice(price: number): PriceSplit {
  const deposit = Math.round((price * DEPOSIT_PERCENT) / 100);
  return { deposit, balance: price - deposit };
}
