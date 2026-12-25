'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  tone?: 'default' | 'vermilion' | 'amber' | 'glacier' | 'navy';
  interactive?: boolean;
}

const CARD_TONE: Record<NonNullable<CardProps['tone']>, string> = {
  default:
    'bg-[var(--bg-surface)] border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(11,25,44,0.04)]',
  vermilion:
    'bg-[var(--bg-surface)] border-[var(--cutoff-vermilion)]/40 shadow-[0_2px_10px_rgba(220,38,38,0.08)]',
  amber:
    'bg-[var(--bg-surface)] border-[var(--onsen-amber)]/35 shadow-[0_1px_4px_rgba(217,119,6,0.08)]',
  glacier:
    'bg-[var(--bg-surface)] border-[var(--glacier-blue)]/30 shadow-[0_2px_10px_rgba(2,132,199,0.08)]',
  navy:
    'bg-[var(--alpine-navy)] text-[var(--snow-white)] border-white/10 shadow-[0_10px_28px_rgba(11,25,44,0.22)]',
};

export function Card({
  children,
  className = '',
  padded = true,
  tone = 'default',
  interactive = false,
}: CardProps) {
  return (
    <div
      className={`min-w-0 rounded-2xl border ${CARD_TONE[tone]} ${padded ? 'p-4' : ''} ${
        interactive ? 'transition-transform duration-150 active:scale-[0.985]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Sheet({ open, onClose, title, children }: SheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.button
            type="button"
            aria-label="Close sheet"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 38 }}
            className="pb-safe relative z-10 w-full max-w-lg rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 pt-3 shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-strong)]" />
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight text-[var(--ink-primary)]">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                Done
              </button>
            </div>
            <div className="max-h-[72dvh] overflow-y-auto pb-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
