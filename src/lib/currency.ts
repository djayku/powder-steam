/** Offline reference FX converter (HKD base). Rates are editable on-device. */

export type CurrencyCode = 'HKD' | 'JPY' | 'TWD';

export interface FxRates {
  /** JPY per 1 HKD */
  jpyPerHkd: number;
  /** TWD per 1 HKD */
  twdPerHkd: number;
}

export const DEFAULT_RATES: FxRates = {
  jpyPerHkd: 19.6,
  twdPerHkd: 4.15,
};

export const CURRENCY_LABEL: Record<CurrencyCode, string> = {
  HKD: 'HK$',
  JPY: '¥',
  TWD: 'NT$',
};

const PER_HKD: Record<CurrencyCode, number> = {
  HKD: 1,
  JPY: 0,
  TWD: 0,
};

export function getPerHkd(currency: CurrencyCode, rates: FxRates): number {
  if (currency === 'HKD') return 1;
  if (currency === 'JPY') return rates.jpyPerHkd;
  return rates.twdPerHkd;
}

export function convert(amount: number, from: CurrencyCode, to: CurrencyCode, rates: FxRates): number {
  if (!Number.isFinite(amount)) return 0;
  const inHkd = amount / getPerHkd(from, rates);
  return inHkd * getPerHkd(to, rates);
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const rounded =
    currency === 'JPY'
      ? Math.round(amount)
      : Math.round(amount * 100) / 100;
  return `${CURRENCY_LABEL[currency]}${rounded.toLocaleString('en-US', {
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
  })}`;
}

export { PER_HKD };
