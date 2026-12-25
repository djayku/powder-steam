'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { BOOKINGS } from '@/data/bookings';
import {
  formatCountdown,
  formatShortDate,
  getTimeStringInTimeZone,
  getTimeZoneShortLabel,
  resolveTodaySnapshot,
} from '@/lib/time';
import { buildAppleMapsUrl, buildGoogleMapsUrl } from '@/lib/maps';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { UpNextHero } from './UpNextHero';
import { TimeSimulator } from '@/components/shell/TimeSimulator';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const KEY_HARD_CUTOFFS = [
  {
    id: 'd5-blue-pond',
    date: '2027-03-31',
    dayLabel: 'Wed Mar 31',
    time: '18:00 JST',
    title: 'Blue Pond Lights-On',
    note: 'Park by 17:40',
  },
  {
    id: 'd8-jozankei-lagoon',
    date: '2027-04-03',
    dayLabel: 'Sat Apr 3',
    time: '14:00 JST',
    title: 'Jozankei Last Entry',
    note: 'Closes 15:00',
  },
  {
    id: 'd9-br115',
    date: '2027-04-04',
    dayLabel: 'Sun Apr 4',
    time: '15:15 JST',
    title: 'BR115 Check-In Cutoff',
    note: 'Delica by 13:30',
  },
] as const;

export function TodayView() {
  const [now, setNow] = useState<Date | null>(null);
  const [simMs, setSimMs] = useLocalStorage<number | null>('sim-time', null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Deterministic SSR fallback date (before Mar 27, 2027 → Day 1 preview)
  const effectiveNow = useMemo(() => {
    if (simMs !== null) return new Date(simMs);
    return now ?? new Date('2027-03-20T09:00:00+08:00');
  }, [now, simMs]);
  const snapshot = useMemo(
    () => resolveTodaySnapshot(effectiveNow, SCHEDULE),
    [effectiveNow],
  );

  const activeLeg = useMemo(
    () => TRIP.legs.find((l) => l.id === snapshot.activeDay.legId) ?? TRIP.legs[0]!,
    [snapshot.activeDay.legId],
  );

  const nowMs = effectiveNow.getTime();
  const upNextCountdown =
    now && snapshot.upNextItem
      ? formatCountdown(snapshot.upNextItem.startMs, nowMs)
      : null;

  const cutoffCountdown =
    now && snapshot.upNextItem?.cutoffMs
      ? formatCountdown(snapshot.upNextItem.cutoffMs, nowMs)
      : null;

  const clockNow = simMs !== null ? effectiveNow : now;
  const hktClock = clockNow ? getTimeStringInTimeZone(clockNow, 'Asia/Hong_Kong') : '--:--';
  const jstClock = clockNow ? getTimeStringInTimeZone(clockNow, 'Asia/Tokyo') : '--:--';

  // Split tracks present on active day
  const skiItemsToday = snapshot.activeDay.items.filter((i) => i.track === 'ski');
  const nikkiItemsToday = snapshot.activeDay.items.filter((i) => i.track === 'nikki');
  const hasSplitTracksToday = skiItemsToday.length > 0 || nikkiItemsToday.length > 0;

  // Quick-link targets
  const heroNav =
    snapshot.currentItem?.item.nav ??
    snapshot.upNextItem?.item.nav ??
    snapshot.activeDay.items.find((i) => i.nav)?.nav;

  const activeBooking = useMemo(() => {
    const id = snapshot.currentItem?.item.bookingId ?? snapshot.upNextItem?.item.bookingId;
    return id ? BOOKINGS.find((b) => b.id === id) : BOOKINGS[0];
  }, [snapshot.currentItem, snapshot.upNextItem]);

  // Hard cutoffs today that aren't already the hero item
  const extraHardCutoffsToday = snapshot.todayHardCutoffs.filter(
    (c) => c.item.id !== snapshot.upNextItem?.item.id,
  );

  return (
    <div className="space-y-6 pb-4">
      {/* Top Date & Dual-Clock Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex items-end justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2">
            <Badge tone={snapshot.phase === 'pre-trip' ? 'yellow' : 'glacier'}>
              {snapshot.phase === 'pre-trip'
                ? 'Day 1 Preview'
                : snapshot.phase === 'post-trip'
                  ? 'Trip Recap'
                  : `Day ${snapshot.activeDay.dayNumber} of ${SCHEDULE.length}`}
            </Badge>
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {activeLeg.name} · {activeLeg.localName}
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            {snapshot.activeDay.weekday}, {formatShortDate(snapshot.activeDay.date)}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {snapshot.activeDay.headline}
          </p>
        </div>

        {/* Dual HKT/CST + JST clock */}
        <div className="shrink-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-right">
          <div className="tabular-nums flex items-center justify-end gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">HKT</span>
            <span>{hktClock}</span>
          </div>
          <div className="tabular-nums mt-0.5 flex items-center justify-end gap-1.5 text-xs font-bold text-[var(--glacier-blue)]">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">JST</span>
            <span>{jstClock}</span>
          </div>
        </div>
      </motion.div>

      {/* Time-Travel Simulator */}
      <TimeSimulator simMs={simMs} onChange={setSimMs} />

      {/* Up Next Hero Card */}
      {snapshot.upNextItem && (
        <UpNextHero
          phase={snapshot.phase}
          timedItem={snapshot.upNextItem}
          countdown={upNextCountdown}
          cutoffCountdown={cutoffCountdown}
        />
      )}

      {/* Extra hard cutoff alert strip (live day with upcoming hard cutoff) */}
      {extraHardCutoffsToday.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06 }}
          aria-label="Today's hard cutoffs"
          className="space-y-2"
        >
          {extraHardCutoffsToday.map((cut) => {
            const tzLabel = getTimeZoneShortLabel(cut.day.timezone);
            const cd = now && cut.cutoffMs ? formatCountdown(cut.cutoffMs, nowMs) : null;
            return (
              <Link
                key={cut.item.id}
                href={`/schedule?day=${cut.day.date}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--cutoff-vermilion)]/35 bg-[var(--cutoff-vermilion-soft)] px-4 py-3 transition-transform active:scale-[0.99]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[var(--cutoff-vermilion)] uppercase">
                    <span className="inline-block h-2 w-2 rounded-full bg-[var(--cutoff-vermilion)]" />
                    <span>Hard Cutoff · {cut.item.cutoff?.time} {tzLabel}</span>
                  </div>
                  <div className="mt-0.5 truncate text-sm font-bold text-[var(--ink-primary)]">
                    {cut.item.cutoff?.label}
                  </div>
                </div>
                {cd && !cd.isPast && (
                  <span className="tabular-nums shrink-0 rounded-xl bg-[var(--cutoff-vermilion)] px-2.5 py-1 text-xs font-extrabold text-white">
                    {cd.compact}
                  </span>
                )}
              </Link>
            );
          })}
        </motion.section>
      )}

      {/* Pre-trip key hard cutoffs glanceable strip */}
      {snapshot.phase === 'pre-trip' && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06 }}
          aria-label="Key hard cutoffs"
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-[var(--cutoff-vermilion)] uppercase">
              Trip Hard Cutoffs
            </h2>
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              Do not miss
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {KEY_HARD_CUTOFFS.map((c) => (
              <Link
                key={c.id}
                href={`/schedule?day=${c.date}`}
                className="rounded-2xl border border-[var(--cutoff-vermilion)]/25 bg-[var(--bg-surface)] p-3 transition-colors hover:border-[var(--cutoff-vermilion)]/50 active:scale-[0.98]"
              >
                <div className="tabular-nums text-xs font-extrabold text-[var(--cutoff-vermilion)]">
                  {c.time}
                </div>
                <div className="mt-1 text-xs font-bold leading-snug text-[var(--ink-primary)]">
                  {c.title}
                </div>
                <div className="mt-1 text-[10px] font-medium text-[var(--ink-muted)]">
                  {c.dayLabel}
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      {/* Now / Next Stack */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        aria-label="Now and next"
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            {snapshot.currentItem ? 'Now & Next' : 'Following Today'}
          </h2>
          <Link
            href={`/schedule?day=${snapshot.activeDay.date}`}
            className="text-xs font-semibold text-[var(--glacier-blue)]"
          >
            See timeline →
          </Link>
        </div>

        {snapshot.currentItem && (
          <Card tone="glacier" className="relative overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="glacier">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--glacier-blue)]" />
                <span>Happening Now</span>
              </Badge>
              <span className="tabular-nums text-xs font-semibold text-[var(--ink-muted)]">
                {snapshot.currentItem.item.startTime}–{snapshot.currentItem.item.endTime}
              </span>
            </div>
            <h3 className="mt-2 text-base font-bold tracking-tight text-[var(--ink-primary)]">
              {snapshot.currentItem.item.title}
            </h3>
            {snapshot.currentItem.item.subtitle && (
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                {snapshot.currentItem.item.subtitle}
              </p>
            )}
          </Card>
        )}

        <div className="space-y-2.5">
          {snapshot.laterItems.map((entry) => (
            <Link
              key={entry.item.id}
              href={`/schedule?day=${entry.day.date}`}
              className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 transition-all hover:border-[var(--border-strong)] active:scale-[0.99]"
            >
              <div className="tabular-nums w-12 shrink-0 text-sm font-bold text-[var(--ink-primary)]">
                {entry.item.startTime}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <CategoryBadge category={entry.item.category} />
                  {entry.item.cutoff?.severity === 'hard' && (
                    <Badge tone="vermilion">Cutoff {entry.item.cutoff.time}</Badge>
                  )}
                  {entry.item.track !== 'all' && (
                    <Badge tone={entry.item.track === 'ski' ? 'glacier' : 'amber'}>
                      {entry.item.track === 'ski' ? 'Jason & Kids' : 'Nikki'}
                    </Badge>
                  )}
                </div>
                <div className="mt-1 truncate text-sm font-bold text-[var(--ink-primary)]">
                  {entry.item.title}
                </div>
                {entry.item.subtitle && (
                  <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                    {entry.item.subtitle}
                  </div>
                )}
              </div>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-[var(--ink-muted)]"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* Today's Split-Track Chips */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.14 }}
        aria-label="Split tracks"
        className="space-y-2.5"
      >
        <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
          {hasSplitTracksToday ? "Today's Split Tracks" : 'Family Tracks'}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/schedule?day=${snapshot.activeDay.date}&track=all`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--glacier-blue)]"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              All 5 Together ({snapshot.activeDay.items.filter((i) => i.track === 'all').length})
            </span>
          </Link>

          {hasSplitTracksToday ? (
            <>
              <Link
                href={`/schedule?day=${snapshot.activeDay.date}&track=ski`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--glacier-blue)]/30 bg-[var(--glacier-blue-soft)] px-3.5 text-xs font-semibold text-[var(--glacier-blue)]"
              >
                <span>Jason &amp; Kids · {skiItemsToday[0]?.startTime} Ski</span>
              </Link>
              <Link
                href={`/schedule?day=${snapshot.activeDay.date}&track=nikki`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--onsen-amber)]/30 bg-[var(--onsen-amber-soft)] px-3.5 text-xs font-semibold text-[var(--onsen-amber)]"
              >
                <span>Nikki · {nikkiItemsToday[0]?.title.split(':')[0]}</span>
              </Link>
            </>
          ) : (
            <Link
              href="/schedule?day=2027-03-30&track=all"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--onsen-amber)]" />
              <span>Furano Split Days: Mar 29–31 →</span>
            </Link>
          )}
        </div>
      </motion.section>

      {/* Quick Links: Vault Doc + Today's Nav (Weather-free) */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.18 }}
        aria-label="Quick links"
        className="space-y-2.5"
      >
        <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
          Quick Links
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Link
            href={activeBooking ? `/vault#${activeBooking.id}` : '/vault'}
            className="flex min-h-[96px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all hover:border-[var(--glacier-blue)]/40 active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--glacier-blue-soft)] text-[var(--glacier-blue)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="6" width="18" height="14" rx="2.5" />
                  <path d="M8 6V4.5A2.5 2.5 0 0 1 10.5 2h3A2.5 2.5 0 0 1 16 4.5V6" />
                </svg>
              </span>
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                Offline
              </span>
            </div>
            <div className="mt-3">
              <div className="text-sm font-bold text-[var(--ink-primary)]">
                Vault Docs
              </div>
              <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                {activeBooking ? activeBooking.title.split('·')[0]?.trim() : 'Bookings & Blockers'}
              </div>
            </div>
          </Link>

          {heroNav ? (
            <div className="flex min-h-[96px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--onsen-amber-soft)] text-[var(--onsen-amber)]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                </span>
                <div className="flex gap-1.5">
                  <a
                    href={buildAppleMapsUrl(heroNav)}
                    className="rounded-lg bg-[var(--glacier-blue-soft)] px-2 py-1 text-[11px] font-bold text-[var(--glacier-blue)]"
                  >
                    Apple
                  </a>
                  <a
                    href={buildGoogleMapsUrl(heroNav)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-bold text-[var(--ink-secondary)]"
                  >
                    Google
                  </a>
                </div>
              </div>
              <div className="mt-3">
                <div className="text-sm font-bold text-[var(--ink-primary)]">
                  Today&apos;s Nav
                </div>
                <div className="mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                  {heroNav.nameLocal}
                </div>
              </div>
            </div>
          ) : (
            <Link
              href={`/schedule?day=${snapshot.activeDay.date}`}
              className="flex min-h-[96px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <span className="text-sm font-bold text-[var(--ink-primary)]">
                Today&apos;s Timeline
              </span>
              <span className="text-xs text-[var(--ink-muted)]">
                Open full day schedule →
              </span>
            </Link>
          )}
        </div>
      </motion.section>
    </div>
  );
}
