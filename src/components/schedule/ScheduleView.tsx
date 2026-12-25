'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import type { ScheduleItem, TrackId } from '@/types/trip';
import {
  formatShortDate,
  getDefaultScheduleDate,
  getTimeZoneShortLabel,
} from '@/lib/time';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Badge } from '@/components/ui/Badge';
import { getCategoryMeta } from '@/components/ui/CategoryBadge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { DayPills } from './DayPills';
import { TimelineCard } from './TimelineCard';
import { ParallelTrackRow } from './ParallelTrackRow';

type TimelineEntry =
  | { kind: 'single'; item: ScheduleItem }
  | { kind: 'parallel'; groupId: string; items: ScheduleItem[] };

function buildTimelineEntries(
  items: ScheduleItem[],
  track: TrackId,
): TimelineEntry[] {
  if (track !== 'all') {
    return items
      .filter((item) => item.track === 'all' || item.track === track)
      .map((item) => ({ kind: 'single', item }));
  }

  const entries: TimelineEntry[] = [];
  const consumedGroups = new Set<string>();

  for (const item of items) {
    if (item.parallelGroupId) {
      if (consumedGroups.has(item.parallelGroupId)) continue;
      consumedGroups.add(item.parallelGroupId);
      const groupItems = items.filter(
        (candidate) => candidate.parallelGroupId === item.parallelGroupId,
      );
      if (groupItems.length > 1) {
        entries.push({
          kind: 'parallel',
          groupId: item.parallelGroupId,
          items: groupItems,
        });
      } else {
        entries.push({ kind: 'single', item });
      }
    } else {
      entries.push({ kind: 'single', item });
    }
  }

  return entries;
}

export function ScheduleView() {
  const [selectedDate, setSelectedDate] = useState<string>(SCHEDULE[0]!.date);
  const [trackFilter, setTrackFilter] = useState<TrackId>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [planBSwaps, setPlanBSwaps] = useLocalStorage<Record<string, boolean>>(
    'planb-swaps',
    {},
  );

  // Set default date to today's trip date in Asia/Hong_Kong (or honor ?day= / ?track=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramDay = params.get('day');
    const paramTrack = params.get('track');

    if (paramDay && SCHEDULE.some((d) => d.date === paramDay)) {
      setSelectedDate(paramDay);
    } else {
      setSelectedDate(getDefaultScheduleDate(new Date(), SCHEDULE));
    }

    if (paramTrack === 'all' || paramTrack === 'ski' || paramTrack === 'nikki') {
      setTrackFilter(paramTrack);
    }
  }, []);

  const selectedDay = useMemo(
    () => SCHEDULE.find((d) => d.date === selectedDate) ?? SCHEDULE[0]!,
    [selectedDate],
  );

  const activeLeg = useMemo(
    () => TRIP.legs.find((l) => l.id === selectedDay.legId) ?? TRIP.legs[0]!,
    [selectedDay.legId],
  );

  const hasSplitTracks = useMemo(
    () => selectedDay.items.some((i) => i.track !== 'all' || Boolean(i.parallelGroupId)),
    [selectedDay],
  );

  const entries = useMemo(
    () => buildTimelineEntries(selectedDay.items, hasSplitTracks ? trackFilter : 'all'),
    [selectedDay.items, hasSplitTracks, trackFilter],
  );

  const handleTogglePlanB = useCallback(
    (itemId: string) => {
      setPlanBSwaps((prev) => ({
        ...prev,
        [itemId]: !prev[itemId],
      }));
    },
    [setPlanBSwaps],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  }, []);

  const tzLabel = getTimeZoneShortLabel(selectedDay.timezone);

  return (
    <div className="space-y-4 pb-6">
      {/* Sticky Day Scrubber */}
      <div className="sticky top-12 z-20 -mx-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-4 pb-2 pt-1 backdrop-blur-md">
        <DayPills
          days={SCHEDULE}
          selectedDate={selectedDay.date}
          onSelectDate={(date) => {
            setSelectedDate(date);
            setTrackFilter('all');
          }}
        />
      </div>

      {/* Day Header */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="glacier">Day {selectedDay.dayNumber}</Badge>
          <Badge tone="neutral">
            {activeLeg.name} · {activeLeg.localName}
          </Badge>
          <Badge tone="slate">{tzLabel}</Badge>
          {selectedDay.drivingDay && (
            <Badge tone="amber">Delica 4WD Day</Badge>
          )}
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink-primary)]">
          {selectedDay.weekday}, {formatShortDate(selectedDay.date)}
        </h1>
        <p className="text-sm leading-snug text-[var(--ink-secondary)]">
          {selectedDay.headline}
        </p>
      </div>

      {/* Segmented Control for Split-Track Days */}
      {hasSplitTracks && (
        <SegmentedControl<TrackId>
          layoutId="schedule-track-filter"
          ariaLabel="Filter schedule by family track"
          value={trackFilter}
          onChange={setTrackFilter}
          options={[
            { value: 'all', label: 'All (Split)' },
            { value: 'ski', label: 'Jason & Kids' },
            { value: 'nikki', label: 'Nikki' },
          ]}
        />
      )}

      {/* Hour-by-Hour Timeline */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${selectedDay.date}-${hasSplitTracks ? trackFilter : 'all'}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="space-y-3.5 pt-1"
        >
          {entries.map((entry, idx) => {
            if (entry.kind === 'parallel') {
              return (
                <ParallelTrackRow
                  key={entry.groupId}
                  items={entry.items}
                  timezone={selectedDay.timezone}
                  planBSwaps={planBSwaps}
                  onTogglePlanB={handleTogglePlanB}
                  onCopied={showToast}
                />
              );
            }

            const { item } = entry;
            const meta = getCategoryMeta(item.category);
            const isLast = idx === entries.length - 1;

            return (
              <div key={item.id} className="flex gap-3">
                {/* Left Time Rail + Vertical Line */}
                <div className="flex w-[46px] shrink-0 flex-col items-end pt-1">
                  <span className="tabular-nums text-xs font-bold leading-none text-[var(--ink-primary)]">
                    {item.startTime}
                  </span>
                  {item.endTime && (
                    <span className="tabular-nums mt-1 text-[10px] font-medium leading-none text-[var(--ink-muted)]">
                      {item.endTime}
                    </span>
                  )}
                </div>

                {/* Timeline Node & Spine */}
                <div className="relative flex w-3.5 shrink-0 flex-col items-center pt-1.5">
                  <span
                    className={`relative z-10 h-3 w-3 rounded-full ring-4 ring-[var(--bg-canvas)] ${
                      item.cutoff?.severity === 'hard'
                        ? 'bg-[var(--cutoff-vermilion)]'
                        : meta.dotColor
                    }`}
                  />
                  {!isLast && (
                    <span
                      className="mt-1 w-px flex-1 bg-[var(--border-strong)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Card Column */}
                <div className="min-w-0 flex-1 pb-1">
                  <TimelineCard
                    item={item}
                    timezone={selectedDay.timezone}
                    isPlanBActive={Boolean(planBSwaps[item.id])}
                    onTogglePlanB={handleTogglePlanB}
                    onCopied={showToast}
                  />
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Copy feedback toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--alpine-navy)] px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-[var(--alpine-navy)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
