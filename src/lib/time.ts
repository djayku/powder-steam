import type { ScheduleItem, TimeZoneId, TripDay } from '@/types/trip';

export type ExtendedTimeZone = TimeZoneId | 'Asia/Hong_Kong';

const TZ_OFFSET_HOURS: Record<ExtendedTimeZone, number> = {
  'Asia/Hong_Kong': 8,
  'Asia/Taipei': 8,
  'Asia/Tokyo': 9,
};

/**
 * Formats a Date into YYYY-MM-DD in the specified timezone.
 */
export function getDateStringInTimeZone(
  date: Date,
  timeZone: ExtendedTimeZone = 'Asia/Hong_Kong',
): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2027';
  const month = parts.find((p) => p.type === 'month')?.value ?? '03';
  const day = parts.find((p) => p.type === 'day')?.value ?? '27';
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date into HH:mm (24h) in the specified timezone.
 */
export function getTimeStringInTimeZone(
  date: Date,
  timeZone: ExtendedTimeZone = 'Asia/Hong_Kong',
): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Converts a local date ('YYYY-MM-DD') and time ('HH:mm') in a non-DST Asian timezone
 * to an exact UTC epoch timestamp in milliseconds.
 */
export function zonedDateTimeToEpochMs(
  dateStr: string,
  timeStr: string,
  timeZone: ExtendedTimeZone,
): number {
  const [yStr = '2027', mStr = '03', dStr = '27'] = dateStr.split('-');
  const [hhStr = '00', mmStr = '00'] = timeStr.split(':');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const hour = Number(hhStr);
  const minute = Number(mmStr);
  const offsetHours = TZ_OFFSET_HOURS[timeZone];

  return Date.UTC(year, month - 1, day, hour - offsetHours, minute, 0, 0);
}

export interface CountdownParts {
  totalMs: number;
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  headline: string;
  compact: string;
}

export function formatCountdown(targetMs: number, nowMs: number): CountdownParts {
  const diff = targetMs - nowMs;
  const isPast = diff <= 0;
  const abs = Math.abs(diff);

  const totalSeconds = Math.floor(abs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  let headline: string;
  let compact: string;

  if (days >= 1) {
    headline = `${days}d ${pad(hours)}h ${pad(minutes)}m`;
    compact = `${days}d ${hours}h`;
  } else if (hours >= 1) {
    headline = `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
    compact = `${hours}h ${pad(minutes)}m`;
  } else {
    headline = `${minutes}m ${pad(seconds)}s`;
    compact = `${minutes}m`;
  }

  return {
    totalMs: diff,
    isPast,
    days,
    hours,
    minutes,
    seconds,
    headline,
    compact,
  };
}

export interface TimedScheduleItem {
  item: ScheduleItem;
  day: TripDay;
  startMs: number;
  endMs: number;
  cutoffMs: number | null;
}

export function enrichDayItems(day: TripDay): TimedScheduleItem[] {
  return day.items.map((item) => {
    const startMs = zonedDateTimeToEpochMs(day.date, item.startTime, day.timezone);
    const endMs = item.endTime
      ? zonedDateTimeToEpochMs(day.date, item.endTime, day.timezone)
      : startMs + 60 * 60 * 1000;
    const cutoffMs = item.cutoff
      ? zonedDateTimeToEpochMs(day.date, item.cutoff.time, day.timezone)
      : null;
    return { item, day, startMs, endMs, cutoffMs };
  });
}

export type TripPhase = 'pre-trip' | 'live' | 'post-trip';

export interface TodaySnapshot {
  phase: TripPhase;
  hkDate: string;
  activeDay: TripDay;
  currentItem: TimedScheduleItem | null;
  upNextItem: TimedScheduleItem | null;
  laterItems: TimedScheduleItem[];
  todayHardCutoffs: TimedScheduleItem[];
}

/**
 * Resolves the active trip day and Up Next item using local Asia/Hong_Kong date
 * for day selection (or Day 1 preview before Mar 27), and exact timezone-aware
 * epochs for item start/end/cutoff comparisons.
 */
export function resolveTodaySnapshot(
  now: Date,
  schedule: TripDay[],
): TodaySnapshot {
  const firstDay = schedule[0]!;
  const lastDay = schedule[schedule.length - 1]!;
  const nowMs = now.getTime();
  const hkDate = getDateStringInTimeZone(now, 'Asia/Hong_Kong');

  let phase: TripPhase = 'live';
  let activeDay: TripDay = firstDay;

  if (hkDate < firstDay.date) {
    phase = 'pre-trip';
    activeDay = firstDay;
  } else if (hkDate > lastDay.date) {
    phase = 'post-trip';
    activeDay = lastDay;
  } else {
    phase = 'live';
    activeDay = schedule.find((d) => d.date === hkDate) ?? firstDay;
  }

  const timed = enrichDayItems(activeDay);

  if (phase === 'pre-trip') {
    const upNextItem = timed[0] ?? null;
    const laterItems = timed.slice(1, 4);
    const todayHardCutoffs = timed.filter((t) => t.item.cutoff?.severity === 'hard');
    return {
      phase,
      hkDate,
      activeDay,
      currentItem: null,
      upNextItem,
      laterItems,
      todayHardCutoffs,
    };
  }

  if (phase === 'post-trip') {
    const lastItem = timed[timed.length - 1] ?? null;
    return {
      phase,
      hkDate,
      activeDay,
      currentItem: null,
      upNextItem: lastItem,
      laterItems: [],
      todayHardCutoffs: [],
    };
  }

  // Live trip day: find current in-progress item and next upcoming item
  const currentItem =
    timed.find((t) => nowMs >= t.startMs && nowMs < t.endMs) ?? null;

  let upNextItem = timed.find((t) => t.startMs > nowMs) ?? null;

  // If all items today have started/ended, peek at tomorrow's first item
  if (!upNextItem) {
    const dayIdx = schedule.findIndex((d) => d.date === activeDay.date);
    const nextDay = dayIdx >= 0 ? schedule[dayIdx + 1] : undefined;
    if (nextDay) {
      const nextTimed = enrichDayItems(nextDay);
      upNextItem = nextTimed[0] ?? null;
    }
  }

  const laterItems = timed
    .filter((t) => {
      if (currentItem && t.item.id === currentItem.item.id) return false;
      if (upNextItem && t.item.id === upNextItem.item.id) return false;
      return t.endMs > nowMs;
    })
    .slice(0, 3);

  const todayHardCutoffs = timed.filter(
    (t) => t.item.cutoff?.severity === 'hard' && (t.cutoffMs ?? t.endMs) > nowMs,
  );

  return {
    phase,
    hkDate,
    activeDay,
    currentItem,
    upNextItem,
    laterItems,
    todayHardCutoffs,
  };
}

/**
 * Default schedule date: today's date in Asia/Hong_Kong if within trip window,
 * Day 1 if before Mar 27, or Day 10 if after Apr 5.
 */
export function getDefaultScheduleDate(now: Date, schedule: TripDay[]): string {
  const firstDay = schedule[0]!;
  const lastDay = schedule[schedule.length - 1]!;
  const hkDate = getDateStringInTimeZone(now, 'Asia/Hong_Kong');

  if (hkDate < firstDay.date) return firstDay.date;
  if (hkDate > lastDay.date) return lastDay.date;
  return schedule.find((d) => d.date === hkDate)?.date ?? firstDay.date;
}

export function formatShortDate(dateStr: string): string {
  const [, mStr = '03', dStr = '27'] = dateStr.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = months[Math.max(0, Number(mStr) - 1)] ?? 'Mar';
  return `${monthLabel} ${Number(dStr)}`;
}

export function getTimeZoneShortLabel(tz: TimeZoneId): string {
  return tz === 'Asia/Tokyo' ? 'JST' : 'CST';
}
