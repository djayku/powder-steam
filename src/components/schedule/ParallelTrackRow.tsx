'use client';

import type { ScheduleItem, TimeZoneId } from '@/types/trip';
import { getTimeZoneShortLabel } from '@/lib/time';
import { TimelineCard } from './TimelineCard';

interface ParallelTrackRowProps {
  items: ScheduleItem[];
  timezone: TimeZoneId;
  planBSwaps: Record<string, boolean>;
  onTogglePlanB: (itemId: string) => void;
  onCopied?: (msg: string) => void;
}

/**
 * Renders overlapping parallelGroupId items side-by-side in 2 clean lanes
 * tailored to 390px iPhone width with zero horizontal overflow.
 */
export function ParallelTrackRow({
  items,
  timezone,
  planBSwaps,
  onTogglePlanB,
  onCopied,
}: ParallelTrackRowProps) {
  const tzLabel = getTimeZoneShortLabel(timezone);
  const skiItem = items.find((i) => i.track === 'ski') ?? items[0];
  const nikkiItem = items.find((i) => i.track === 'nikki') ?? items[1];

  const earliestStart = items
    .map((i) => i.startTime)
    .sort()[0] ?? '10:00';
  const latestEnd = items
    .map((i) => i.endTime ?? i.startTime)
    .sort()
    .slice(-1)[0];

  return (
    <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/70 p-2.5">
      {/* Shared split-track header */}
      <div className="mb-2 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--glacier-blue)]" />
          <span className="h-2 w-2 -ml-1 rounded-full bg-[var(--onsen-amber)]" />
          <span className="text-[11px] font-bold tracking-wide text-[var(--ink-secondary)] uppercase">
            Parallel Split Track
          </span>
        </div>
        <span className="tabular-nums text-[11px] font-bold text-[var(--ink-primary)]">
          {earliestStart}
          {latestEnd && latestEnd !== earliestStart ? `–${latestEnd}` : ''} {tzLabel}
        </span>
      </div>

      {/* Two side-by-side lanes */}
      <div className="grid grid-cols-2 gap-2">
        {skiItem && (
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="truncate text-[10px] font-extrabold tracking-wider text-[var(--glacier-blue)] uppercase">
                Jason &amp; Kids
              </span>
              <span className="tabular-nums text-[10px] font-semibold text-[var(--ink-muted)]">
                {skiItem.startTime}
              </span>
            </div>
            <TimelineCard
              item={skiItem}
              timezone={timezone}
              isPlanBActive={Boolean(planBSwaps[skiItem.id])}
              onTogglePlanB={onTogglePlanB}
              compact
              onCopied={onCopied}
            />
          </div>
        )}

        {nikkiItem && (
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="truncate text-[10px] font-extrabold tracking-wider text-[var(--onsen-amber)] uppercase">
                Nikki
              </span>
              <span className="tabular-nums text-[10px] font-semibold text-[var(--ink-muted)]">
                {nikkiItem.startTime}
              </span>
            </div>
            <TimelineCard
              item={nikkiItem}
              timezone={timezone}
              isPlanBActive={Boolean(planBSwaps[nikkiItem.id])}
              onTogglePlanB={onTogglePlanB}
              compact
              onCopied={onCopied}
            />
          </div>
        )}
      </div>
    </div>
  );
}
