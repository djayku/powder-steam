'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ExplorerQuest, LegId } from '@/types/trip';

const LEG_PILL: Record<LegId, { label: string; className: string }> = {
  taipei: {
    label: 'Taipei',
    className: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  furano: {
    label: 'Furano',
    className: 'bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
  sapporo: {
    label: 'Sapporo',
    className: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  },
  taoyuan: {
    label: 'Taoyuan',
    className: 'bg-yellow-500/20 text-amber-900 dark:text-yellow-300',
  },
};

interface StampCardProps {
  quest: ExplorerQuest;
  collected: boolean;
  onToggle: (questId: string) => void;
}

export function StampCard({ quest, collected, onToggle }: StampCardProps) {
  const prefersReduced = useReducedMotion();
  const leg = LEG_PILL[quest.legId];

  const handleClick = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
    onToggle(quest.id);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-pressed={collected}
      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      className={`group relative flex min-h-[144px] w-full min-w-0 flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-3 text-center transition-colors ${
        collected
          ? 'border-[var(--warm-yellow)] bg-[var(--warm-yellow-soft)]/70 shadow-[0_6px_18px_rgba(250,204,21,0.22)] dark:bg-yellow-500/15'
          : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--warm-yellow)]/70'
      }`}
    >
      {/* Top row: Leg tag + points */}
      <div className="flex w-full items-center justify-between gap-1">
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${leg.className}`}
        >
          {leg.label}
        </span>
        <span
          className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
            collected
              ? 'bg-[var(--alpine-navy)] text-[var(--warm-yellow)] dark:bg-[var(--warm-yellow)] dark:text-[var(--alpine-navy)]'
              : 'bg-[var(--bg-canvas)] text-[var(--ink-muted)]'
          }`}
        >
          +{quest.points}
        </span>
      </div>

      {/* Center Stamp Medallion */}
      <div className="relative my-1.5 flex items-center justify-center">
        {collected && !prefersReduced && (
          <motion.span
            key={`${quest.id}-ring`}
            initial={{ scale: 0.6, opacity: 0.9 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none absolute h-14 w-14 rounded-full border-2 border-[var(--warm-yellow)]"
            aria-hidden="true"
          />
        )}

        <motion.div
          animate={
            prefersReduced
              ? undefined
              : collected
                ? { scale: [1, 1.22, 0.96, 1.04, 1], rotate: [0, -8, 6, 0] }
                : { scale: 1, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 text-3xl leading-none ${
            collected
              ? 'border-[var(--alpine-navy)]/20 bg-white shadow-sm dark:border-yellow-300/40 dark:bg-[var(--alpine-navy)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] grayscale-[0.55] opacity-75'
          }`}
          aria-hidden="true"
        >
          {quest.emoji}
        </motion.div>

        {collected && (
          <motion.span
            initial={prefersReduced ? false : { scale: 0, rotate: -25 }}
            animate={{ scale: 1, rotate: -10 }}
            transition={{ type: 'spring', stiffness: 520, damping: 20 }}
            className="absolute -bottom-1 -right-2 rounded-full border border-[var(--alpine-navy)]/15 bg-[var(--warm-yellow)] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[var(--alpine-navy)] shadow-sm"
          >
            Got it!
          </motion.span>
        )}
      </div>

      {/* Short, kid-friendly title */}
      <p className="w-full break-words text-sm font-extrabold leading-tight tracking-tight text-[var(--ink-primary)]">
        {quest.title}
      </p>
    </motion.button>
  );
}
