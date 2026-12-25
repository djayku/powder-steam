'use client';

import { useEffect, useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Icon } from '@/components/ui/Icon';
import {
  CURRENCY_LABEL,
  DEFAULT_RATES,
  convert,
  fetchLiveRates,
  formatMoney,
  type CurrencyCode,
  type FxRates,
} from '@/lib/currency';

const CURRENCIES: CurrencyCode[] = ['HKD', 'JPY', 'TWD'];
const FX_TTL = 24 * 60 * 60 * 1000;

export function CurrencyConverter() {
  const [amountText, setAmountText] = useState('100');
  const [currency, setCurrency] = useState<CurrencyCode>('HKD');
  const [rates, setRates, hydrated] = useLocalStorage<FxRates>('fx-rates', DEFAULT_RATES);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const refreshLive = async (silent = false) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (!silent) setStatusNote('Offline — using saved rates');
      return;
    }
    setRefreshing(true);
    setStatusNote(null);
    const fresh = await fetchLiveRates();
    setRefreshing(false);
    if (fresh) {
      setRates(fresh);
      if (!silent) setStatusNote('Live rates updated');
    } else if (!silent) {
      setStatusNote('Could not refresh — using saved rates');
    }
  };

  // Auto-refresh once when stale (>24h) and not manually overridden
  useEffect(() => {
    if (!hydrated || rates.source === 'manual') return;
    const stale = !rates.updatedAt || Date.now() - rates.updatedAt > FX_TTL;
    if (stale && typeof navigator !== 'undefined' && navigator.onLine) {
      void refreshLive(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const amount = Number.parseFloat(amountText) || 0;

  const updateRate = (field: 'jpyPerHkd' | 'twdPerHkd', value: string) => {
    const n = Number.parseFloat(value);
    if (!Number.isFinite(n) || n <= 0) return;
    setRates((prev) => ({ ...prev, [field]: n, source: 'manual', updatedAt: Date.now() }));
  };

  const updatedLabel = rates.updatedAt
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
        new Date(rates.updatedAt),
      )
    : null;

  return (
    <section
      aria-label="Currency converter"
      className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
          Currency Converter
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void refreshLive(false)}
            disabled={refreshing}
            aria-label="Refresh live exchange rates"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3 text-[12px] font-semibold text-[var(--ink-secondary)] active:scale-95 disabled:opacity-50"
          >
            <Icon name="sync" size={14} className={refreshing ? 'animate-spin' : undefined} />
            {refreshing ? 'Updating…' : 'Live FX'}
          </button>
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            className="min-h-[44px] rounded-full border border-[var(--border-strong)] px-3 text-[12px] font-semibold text-[var(--ink-secondary)] active:scale-95"
          >
            {editing ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          inputMode="decimal"
          aria-label="Amount"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value.replace(/[^0-9.]/g, ''))}
          className="tabular-nums min-h-[48px] w-full min-w-0 flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-2xl font-bold text-[var(--ink-primary)] outline-none focus:border-[var(--glacier-blue)]"
        />
        <span className="text-lg font-bold text-[var(--ink-muted)]">
          {CURRENCY_LABEL[currency]}
        </span>
      </div>

      <div className="mt-3">
        <SegmentedControl<CurrencyCode>
          ariaLabel="Convert from currency"
          layoutId="fx-currency-switch"
          value={currency}
          onChange={setCurrency}
          options={CURRENCIES.map((c) => ({ value: c, label: c }))}
        />
      </div>

      {editing && (
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--alpine-navy-soft)] p-3 text-xs">
          <label className="flex flex-col gap-1 font-semibold text-[var(--ink-muted)]">
            JPY per 1 HKD
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              defaultValue={rates.jpyPerHkd}
              key={`jpy-${rates.jpyPerHkd}`}
              onBlur={(e) => updateRate('jpyPerHkd', e.target.value)}
              className="tabular-nums min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-base font-bold text-[var(--ink-primary)]"
            />
          </label>
          <label className="flex flex-col gap-1 font-semibold text-[var(--ink-muted)]">
            TWD per 1 HKD
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              defaultValue={rates.twdPerHkd}
              key={`twd-${rates.twdPerHkd}`}
              onBlur={(e) => updateRate('twdPerHkd', e.target.value)}
              className="tabular-nums min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-base font-bold text-[var(--ink-primary)]"
            />
          </label>
        </div>
      )}

      <div className="mt-3 space-y-2">
        {CURRENCIES.filter((c) => c !== currency).map((c) => (
          <div
            key={c}
            className="flex items-center justify-between rounded-2xl bg-[var(--alpine-navy-soft)] px-3.5 py-2.5"
          >
            <span className="text-[12px] font-semibold text-[var(--ink-muted)]">{c}</span>
            <span className="tabular-nums text-[20px] font-bold text-[var(--ink-primary)]">
              {formatMoney(convert(amount, currency, c, rates), c)}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-2.5 text-[11px] text-[var(--ink-muted)]">
        1 HKD = ¥{rates.jpyPerHkd} · NT${rates.twdPerHkd}
        {rates.source === 'live' && updatedLabel ? ` · Rates by ExchangeRate-API (${updatedLabel})` : null}
        {rates.source === 'manual' ? ' · Custom rate' : null}
        {rates.source === 'default' || !rates.source ? ' · Offline reference rate' : null}
      </p>
      {statusNote && (
        <p role="status" aria-live="polite" className="mt-1 text-[11px] font-medium text-[var(--glacier-blue)]">
          {statusNote}
        </p>
      )}
    </section>
  );
}
