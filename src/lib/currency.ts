/** Offline-first FX converter (HKD base) with keyless live refresh via open.er-api.com. */

export type CurrencyCode = 'HKD' | 'JPY' | 'TWD';

export interface FxRates {
  /** JPY per 1 HKD */
  jpyPerHkd: number;
  /** TWD per 1 HKD */
  twdPerHkd: number;
  /** Epoch ms of last live fetch or manual edit */
  updatedAt?: number;
  source?: 'live' | 'manual' | 'default';
}

export const DEFAULT_RATES: FxRates = {
  jpyPerHkd: 20.66,
  twdPerHkd: 4.15,
  source: 'default',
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

/** Fetches fresh HKD→JPY & HKD→TWD rates from open.er-api.com (free, keyless, CORS-open). */
export async function fetchLiveRates(): Promise<FxRates | null> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/HKD');
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
    const jpy = json.rates?.JPY;
    const twd = json.rates?.TWD;
    if (typeof jpy !== 'number' || typeof twd !== 'number' || jpy <= 0 || twd <= 0) return null;
    return {
      jpyPerHkd: Math.round(jpy * 100) / 100,
      twdPerHkd: Math.round(twd * 100) / 100,
      updatedAt: Date.now(),
      source: 'live',
    };
  } catch {
    return null;
  }
}

export { PER_HKD };
