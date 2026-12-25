import { convert, type CurrencyCode, type FxRates } from './currency';

export type ExpenseCategory = 'food' | 'ski' | 'onsen' | 'drive' | 'shop' | 'lodging' | 'other';

export interface Expense {
  id: string;
  amount: number;
  currency: CurrencyCode;
  category: ExpenseCategory;
  dayNumber: number;
  note: string;
  createdAt: number;
}

export const EXPENSE_CATEGORIES: { id: ExpenseCategory; label: string }[] = [
  { id: 'food', label: 'Food' },
  { id: 'ski', label: 'Ski' },
  { id: 'onsen', label: 'Onsen' },
  { id: 'drive', label: 'Drive & Fuel' },
  { id: 'shop', label: 'Shop' },
  { id: 'lodging', label: 'Stay' },
  { id: 'other', label: 'Other' },
];

export function expenseToHkd(expense: Expense, rates: FxRates): number {
  return convert(expense.amount, expense.currency, 'HKD', rates);
}

export function totalExpensesHkd(expenses: Expense[], rates: FxRates): number {
  return expenses.reduce((sum, e) => sum + expenseToHkd(e, rates), 0);
}

function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildExpensesCsv(expenses: Expense[], rates: FxRates): string {
  const header = ['Day', 'Category', 'Amount', 'Currency', 'HKD', 'Note', 'Logged'];
  const rows = [...expenses]
    .sort((a, b) => a.dayNumber - b.dayNumber || a.createdAt - b.createdAt)
    .map((e) => [
      `Day ${e.dayNumber}`,
      e.category,
      e.amount,
      e.currency,
      expenseToHkd(e, rates).toFixed(2),
      e.note,
      new Date(e.createdAt).toISOString().slice(0, 16).replace('T', ' '),
    ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export async function exportExpensesCsv(expenses: Expense[], rates: FxRates): Promise<'shared' | 'downloaded'> {
  const csv = buildExpensesCsv(expenses, rates);
  const filename = 'powder-steam-expenses-2027.csv';
  const file = new File([csv], filename, { type: 'text/csv;charset=utf-8' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: 'Powder & Steam Expenses',
        files: [file],
      });
      return 'shared';
    } catch {
      // User cancelled or share failed — fall through to download
    }
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
