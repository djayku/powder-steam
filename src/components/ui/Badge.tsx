import type { ReactNode } from 'react';

export type BadgeTone =
  | 'neutral'
  | 'glacier'
  | 'amber'
  | 'vermilion'
  | 'yellow'
  | 'emerald'
  | 'slate'
  | 'indigo'
  | 'rose';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-[var(--bg-canvas)] text-[var(--ink-secondary)] border-[var(--border-subtle)]',
  glacier:
    'bg-[var(--glacier-blue-soft)] text-[var(--glacier-blue)] border-[var(--glacier-blue)]/25',
  amber:
    'bg-[var(--onsen-amber-soft)] text-[var(--onsen-amber)] border-[var(--onsen-amber)]/25',
  vermilion:
    'bg-[var(--cutoff-vermilion-soft)] text-[var(--cutoff-vermilion)] border-[var(--cutoff-vermilion)]/30',
  yellow:
    'bg-[var(--warm-yellow-soft)] text-amber-800 dark:text-[var(--warm-yellow)] border-amber-500/25',
  emerald:
    'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  slate:
    'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-500/25',
  indigo:
    'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  rose:
    'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  size?: 'xs' | 'sm';
  className?: string;
}

export function Badge({
  children,
  tone = 'neutral',
  size = 'xs',
  className = '',
}: BadgeProps) {
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold leading-none tracking-tight whitespace-nowrap ${sizeClass} ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
