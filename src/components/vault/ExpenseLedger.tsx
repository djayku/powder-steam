'use client';

import { useMemo, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Icon } from '@/components/ui/Icon';
import {
  DEFAULT_RATES,
  convert,
  formatMoney,
  type CurrencyCode,
  type FxRates,
} from '@/lib/currency';
import {
  EXPENSE_CATEGORIES,
  expenseToHkd,
  exportExpensesCsv,
  totalExpensesHkd,
  type Expense,
  type ExpenseCategory,
} from '@/lib/ledger';

const CURRENCIES: CurrencyCode[] = ['JPY', 'TWD', 'HKD'];

export function ExpenseLedger() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [rates] = useLocalStorage<FxRates>('fx-rates', DEFAULT_RATES);
  const [adding, setAdding] = useState(false);

  const [amountText, setAmountText] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('JPY');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [dayNumber, setDayNumber] = useState<number>(1);
  const [note, setNote] = useState('');
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const grandTotalHkd = useMemo(() => totalExpensesHkd(expenses, rates), [expenses, rates]);

  const byDay = useMemo(() => {
    const map = new Map<number, Expense[]>();
    for (const exp of expenses) {
      const list = map.get(exp.dayNumber) ?? [];
      list.push(exp);
      map.set(exp.dayNumber, list);
    }
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([day, list]) => ({
        day,
        headline: SCHEDULE.find((d) => d.dayNumber === day)?.weekday ?? '',
        items: [...list].sort((a, b) => b.createdAt - a.createdAt),
        subtotalHkd: totalExpensesHkd(list, rates),
      }));
  }, [expenses, rates]);

  const parsedAmount = Number.parseFloat(amountText);
  const canSave = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const previewHkd = canSave ? convert(parsedAmount, currency, 'HKD', rates) : 0;

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    const entry: Expense = {
      id: `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      amount: parsedAmount,
      currency,
      category,
      dayNumber,
      note: note.trim(),
      createdAt: Date.now(),
    };
    setExpenses((prev) => [entry, ...prev]);
    setAmountText('');
    setNote('');
    setAdding(false);
  };

  const removeExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleExport = async () => {
    if (expenses.length === 0) return;
    const result = await exportExpensesCsv(expenses, rates);
    setExportMsg(result === 'shared' ? 'Shared CSV' : 'Downloaded CSV');
    window.setTimeout(() => setExportMsg(null), 2000);
  };

  return (
    <section
      aria-label="Trip expenses"
      className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Running Trip Total
          </p>
          <p className="mt-0.5 text-[28px] font-bold leading-none tracking-[-0.02em] tabular-nums text-[var(--ink-primary)]">
            {formatMoney(grandTotalHkd, 'HKD')}
          </p>
          <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
            {expenses.length === 0
              ? 'No expenses logged yet · stored offline'
              : `${expenses.length} ${expenses.length === 1 ? 'entry' : 'entries'} · single HKD total`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {expenses.length > 0 && (
            <button
              type="button"
              onClick={() => void handleExport()}
              aria-label="Export expenses as CSV"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink-secondary)] active:scale-95"
            >
              <Icon name="download" size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-expanded={adding}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-white active:scale-95"
            style={{ background: 'var(--glacier-blue)' }}
          >
            <Icon name={adding ? 'x' : 'plus'} size={16} />
            {adding ? 'Cancel' : 'Add'}
          </button>
        </div>
      </div>

      {exportMsg && (
        <p role="status" aria-live="polite" className="mt-2 text-[12px] font-semibold text-[var(--glacier-blue)]">
          {exportMsg}
        </p>
      )}

      {adding && (
        <form onSubmit={addExpense} className="mt-4 space-y-3 rounded-2xl bg-[var(--alpine-navy-soft)] p-3.5">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              required
              placeholder="Amount"
              aria-label="Expense amount"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value.replace(/[^0-9.]/g, ''))}
              className="tabular-nums min-h-[46px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[18px] font-bold text-[var(--ink-primary)] outline-none focus:border-[var(--glacier-blue)]"
            />
            <div className="flex gap-1">
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  aria-pressed={currency === c}
                  className="min-h-[46px] rounded-xl px-2.5 text-[12px] font-bold"
                  style={
                    currency === c
                      ? { background: 'var(--glacier-blue)', color: '#fff' }
                      : { background: 'var(--bg-surface)', color: 'var(--ink-secondary)' }
                  }
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--ink-muted)]">
              Day
              <select
                value={dayNumber}
                onChange={(e) => setDayNumber(Number(e.target.value))}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-semibold text-[var(--ink-primary)]"
              >
                {SCHEDULE.map((d) => (
                  <option key={d.dayNumber} value={d.dayNumber}>
                    Day {d.dayNumber} ({d.weekday} {d.date.slice(5)})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[11px] font-semibold text-[var(--ink-muted)]">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-semibold text-[var(--ink-primary)]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <input
            type="text"
            placeholder="Note (e.g. Kumagera dinner, fuel, lift pass)"
            aria-label="Expense note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[14px] text-[var(--ink-primary)] outline-none focus:border-[var(--glacier-blue)]"
          />

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[12px] font-semibold tabular-nums text-[var(--ink-muted)]">
              {canSave ? `≈ ${formatMoney(previewHkd, 'HKD')}` : 'Enter an amount'}
            </span>
            <button
              type="submit"
              disabled={!canSave}
              className="min-h-[44px] rounded-full px-5 text-[13px] font-semibold text-white disabled:opacity-40 active:scale-95"
              style={{ background: 'var(--glacier-blue)' }}
            >
              Save expense
            </button>
          </div>
        </form>
      )}

      {byDay.length > 0 && (
        <div className="mt-4 space-y-3">
          {byDay.map((group) => (
            <div key={group.day}>
              <div className="mb-1 flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <span>
                  Day {group.day} · {group.headline}
                </span>
                <span className="tabular-nums">{formatMoney(group.subtotalHkd, 'HKD')}</span>
              </div>
              <ul className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                {group.items.map((exp) => {
                  const catLabel = EXPENSE_CATEGORIES.find((c) => c.id === exp.category)?.label ?? exp.category;
                  return (
                    <li key={exp.id} className="flex items-center gap-2.5 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                          {exp.note || catLabel}
                        </p>
                        <p className="text-[11px] tabular-nums text-[var(--ink-muted)]">
                          {catLabel} · {formatMoney(exp.amount, exp.currency)}
                          {exp.currency !== 'HKD' ? ` → ${formatMoney(expenseToHkd(exp, rates), 'HKD')}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExpense(exp.id)}
                        aria-label={`Delete ${exp.note || catLabel} expense`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] hover:text-[var(--cutoff-vermilion)] active:scale-95"
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
