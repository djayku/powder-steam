'use client';

import { motion } from 'framer-motion';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-grid w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold tracking-tight transition-colors ${
              active
                ? 'text-[var(--ink-primary)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                className="absolute inset-0 -z-10 rounded-lg bg-[var(--glacier-blue-soft)] ring-1 ring-[var(--glacier-blue)]/25"
              />
            )}
            <span className="truncate">{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                  active
                    ? 'bg-[var(--glacier-blue)] text-white'
                    : 'bg-[var(--bg-canvas)] text-[var(--ink-muted)]'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
