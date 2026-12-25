'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { CountdownParts, TimedScheduleItem, TripPhase } from '@/lib/time';
import { formatShortDate, getTimeZoneShortLabel } from '@/lib/time';
import { buildAppleMapsUrl } from '@/lib/maps';
import { CategoryBadge } from '@/components/ui/CategoryBadge';

interface UpNextHeroProps {
  phase: TripPhase;
  timedItem: TimedScheduleItem;
  countdown: CountdownParts | null;
  cutoffCountdown: CountdownParts | null;
}

export function UpNextHero({
  phase,
  timedItem,
  countdown,
  cutoffCountdown,
}: UpNextHeroProps) {
  const { item, day } = timedItem;
  const tzLabel = getTimeZoneShortLabel(day.timezone);
  const hasHardCutoff = item.cutoff?.severity === 'hard';
  const hasSoftCutoff = item.cutoff?.severity === 'soft';

  const eyebrow =
    phase === 'pre-trip'
      ? `Day ${day.dayNumber} Preview · ${day.weekday} ${formatShortDate(day.date)}`
      : phase === 'post-trip'
        ? 'Trip Complete'
        : `Up Next · Day ${day.dayNumber}`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Up Next"
      className="overflow-hidden rounded-3xl border border-white/10 bg-[var(--alpine-navy)] text-[var(--snow-white)] shadow-[0_14px_34px_rgba(11,25,44,0.22)]"
    >
      {/* Hard cutoff strip pinned at top of hero when item has a hard cutoff */}
      {hasHardCutoff && item.cutoff && (
        <div className="flex items-start justify-between gap-3 bg-[var(--cutoff-vermilion)] px-5 py-3 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase">
              <span className="inline-block h-2 w-2 rounded-full bg-white" />
              <span>Hard Cutoff · {item.cutoff.time} {tzLabel}</span>
            </div>
            <p className="mt-0.5 text-sm font-bold leading-snug">
              {item.cutoff.label}
            </p>
            {item.cutoff.anchorNote && (
              <p className="mt-0.5 text-xs leading-snug text-white/90">
                {item.cutoff.anchorNote}
              </p>
            )}
          </div>
          {cutoffCountdown && !cutoffCountdown.isPast && (
            <div className="shrink-0 rounded-xl bg-black/20 px-2.5 py-1.5 text-right">
              <div className="text-[10px] font-semibold tracking-wide text-white/80 uppercase">
                Cutoff in
              </div>
              <div className="tabular-nums text-sm font-extrabold">
                {cutoffCountdown.compact}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-6">
        {/* Eyebrow + category */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--warm-yellow)] uppercase">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--warm-yellow)]" />
            {eyebrow}
          </span>
          <CategoryBadge category={item.category} />
        </div>

        {/* Live countdown display */}
        <div className="mt-5">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {phase === 'post-trip' ? 'Final leg' : 'Starts in'}
          </div>
          <div className="tabular-nums mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-[42px]">
            {phase === 'post-trip'
              ? 'Home Safe'
              : countdown
                ? countdown.isPast
                  ? 'Starting Now'
                  : countdown.headline
                : `${item.startTime} ${tzLabel}`}
          </div>
        </div>

        {/* Item title & subtitle */}
        <div className="mt-5 border-t border-white/10 pt-5">
          <div className="tabular-nums flex items-center gap-2 text-xs font-semibold text-sky-300">
            <span>
              {item.startTime}
              {item.endTime ? ` – ${item.endTime}` : ''} {tzLabel}
            </span>
            {item.nav?.driveMinsFromPrev && (
              <>
                <span className="text-white/30">·</span>
                <span className="text-slate-300">
                  ~{item.nav.driveMinsFromPrev} min drive
                </span>
              </>
            )}
          </div>
          <h2 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight text-white">
            {item.title}
          </h2>
          {item.subtitle && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {item.subtitle}
            </p>
          )}
        </div>

        {/* Soft cutoff callout */}
        {hasSoftCutoff && item.cutoff && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-200">
            <span className="font-bold">Target {item.cutoff.time} {tzLabel}:</span>{' '}
            {item.cutoff.label}
            {item.cutoff.anchorNote ? ` — ${item.cutoff.anchorNote}` : ''}
          </div>
        )}

        {/* Guardrail inline note */}
        {item.guardrail && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
            <span className="font-bold text-[var(--warm-yellow)] uppercase">
              {item.guardrail.kind}:
            </span>{' '}
            {item.guardrail.text}
          </div>
        )}

        {/* Hero action strip */}
        <div className="mt-5 flex flex-wrap gap-2">
          {item.nav && (
            <a
              href={buildAppleMapsUrl(item.nav)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--glacier-blue)] px-4 text-sm font-bold text-white transition-transform active:scale-[0.98]"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="3 11 22 2 13 21 11 13 3 11" />
              </svg>
              <span>Navigate</span>
            </a>
          )}
          {item.bookingId && (
            <Link
              href={`/vault#${item.bookingId}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <span>Vault Ref</span>
            </Link>
          )}
          <Link
            href={`/schedule?day=${day.date}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10"
          >
            Full Day
          </Link>
        </div>
      </div>
    </motion.section>
  );
}
