'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import {
  CURRENCY_LABEL,
  DEFAULT_RATES,
  convert,
  formatMoney,
  type CurrencyCode,
  type FxRates,
} from '@/lib/currency';

const CURRENCIES: CurrencyCode[] = ['HKD', 'JPY', 'TWD'];

export function CurrencyConverter() {
  const [amountText, setAmountText] = useState('100');
  const [currency, setCurrency] = useState<CurrencyCode>('HKD');
  const [rates, setRates] = useLocalStorage<FxRates>('fx-rates', DEFAULT_RATES);
  const [editing, setEditing] = useState(false);

  const amount = Number.parseFloat(amountText) || 0;

  const updateRate = (field: keyof FxRates, value: string) => {
    const n = Number.parseFloat(value);
    if (!Number.isFinite(n) || n <= 0) return;
    setRates((prev) => ({ ...prev, [field]: n }));
  };

  return (
    <section
      aria-label="Currency converter"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold tracking-tight text-[var(--ink-primary)]">
          💱 Quick Converter
        </h2>
        <button
          type="button"
          onClick={() => setEditing((e) => !e)}
          className="min-h-[32px] rounded-full border border-[var(--border-subtle)] px-2.5 text-[11px] font-bold text-[var(--ink-muted)]"
        >
          {editing ? 'Done' : 'Rates'}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          inputMode="decimal"
          aria-label="Amount"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value.replace(/[^0-9.]/g, ''))}
          className="tabular-nums min-h-[48px] w-full min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-2xl font-black text-[var(--ink-primary)] outline-none focus:border-[var(--glacier-blue)]"
        />
        <span className="text-lg font-black text-[var(--ink-muted)]">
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
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-canvas)] p-3 text-xs">
          <label className="flex flex-col gap-1 font-bold text-[var(--ink-muted)]">
            JPY per 1 HKD
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              defaultValue={rates.jpyPerHkd}
              onBlur={(e) => updateRate('jpyPerHkd', e.target.value)}
              className="tabular-nums min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-base font-extrabold text-[var(--ink-primary)]"
            />
          </label>
          <label className="flex flex-col gap-1 font-bold text-[var(--ink-muted)]">
            TWD per 1 HKD
            <input
              type="number"
              inputMode="decimal"
              step="0.05"
              defaultValue={rates.twdPerHkd}
              onBlur={(e) => updateRate('twdPerHkd', e.target.value)}
              className="tabular-nums min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-base font-extrabold text-[var(--ink-primary)]"
            />
          </label>
        </div>
      )}

      <div className="mt-3 space-y-2">
        {CURRENCIES.filter((c) => c !== currency).map((c) => (
          <div
            key={c}
            className="flex items-center justify-between rounded-xl bg-[var(--bg-canvas)] px-3 py-2"
          >
            <span className="text-xs font-bold text-[var(--ink-muted)]">{c}</span>
            <span className="tabular-nums text-xl font-black text-[var(--ink-primary)]">
              {formatMoney(convert(amount, currency, c, rates), c)}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10px] font-semibold text-[var(--ink-muted)]">
        Offline reference rates · tap Rates to edit
      </p>
    </section>
  );
}
