'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { LegId, TripDay } from '@/types/trip';
import { formatShortDate } from '@/lib/time';

const LEG_DOT: Record<LegId, string> = {
  taipei: 'bg-[var(--onsen-amber)]',
  furano: 'bg-[var(--glacier-blue)]',
  sapporo: 'bg-slate-400',
  taoyuan: 'bg-[var(--warm-yellow)]',
};

interface DayPillsProps {
  days: TripDay[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function DayPills({ days, selectedDate, onSelectDate }: DayPillsProps) {
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [selectedDate]);

  return (
    <div
      className="-mx-4 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ touchAction: 'pan-x' }}
      role="tablist"
      aria-label="Trip days Mar 27 to Apr 5"
    >
      <div className="flex w-max items-center gap-2">
        {days.map((day) => {
          const active = day.date === selectedDate;
          const short = formatShortDate(day.date);
          const hasHardCutoff = day.items.some((i) => i.cutoff?.severity === 'hard');

          return (
            <button
              key={day.date}
              ref={active ? activeRef : null}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectDate(day.date)}
              className={`relative flex min-h-[54px] min-w-[66px] flex-col items-center justify-center rounded-2xl border px-2.5 py-1.5 transition-colors active:scale-[0.97] ${
                active
                  ? 'border-[var(--alpine-navy)] text-white dark:border-[var(--glacier-blue)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="schedule-active-day-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 -z-10 rounded-2xl bg-[var(--alpine-navy)] dark:bg-[var(--glacier-blue)]"
                />
              )}
              <span
                className={`text-[10px] font-semibold uppercase tracking-wide ${
                  active ? 'text-white/75' : 'text-[var(--ink-muted)]'
                }`}
              >
                {day.weekday}
              </span>
              <span className="tabular-nums mt-0.5 text-xs font-bold">
                {short}
              </span>
              <span className="mt-1 flex items-center gap-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    active ? 'bg-[var(--warm-yellow)]' : LEG_DOT[day.legId]
                  }`}
                />
                {hasHardCutoff && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--cutoff-vermilion)]"
                    title="Hard cutoff on this day"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
