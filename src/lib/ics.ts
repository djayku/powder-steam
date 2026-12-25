import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { zonedDateTimeToEpochMs } from '@/lib/time';

/** RFC 5545 TEXT escaping. */
function esc(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Fold content lines to 75 octets (CRLF + single space continuation). */
function fold(line: string): string {
  if (line.length <= 74) return line;
  const parts: string[] = [];
  let rest = line;
  let first = true;
  while (rest.length > 0) {
    const budget = first ? 74 : 73;
    parts.push((first ? '' : ' ') + rest.slice(0, budget));
    rest = rest.slice(budget);
    first = false;
  }
  return parts.join('\r\n');
}

function utcStamp(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(
    d.getUTCHours(),
  )}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}

interface IcsEvent {
  uid: string;
  startMs: number;
  endMs: number;
  summary: string;
  description?: string;
  location?: string;
  alarmMinutesBefore?: number;
  allDayDate?: string;
}

function eventBlock(ev: IcsEvent): string {
  const lines: string[] = ['BEGIN:VEVENT', `UID:${ev.uid}`, 'DTSTAMP:20260101T000000Z'];
  if (ev.allDayDate) {
    const compact = ev.allDayDate.replace(/-/g, '');
    const next = new Date(`${ev.allDayDate}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const p = (n: number) => String(n).padStart(2, '0');
    const nextCompact = `${next.getUTCFullYear()}${p(next.getUTCMonth() + 1)}${p(next.getUTCDate())}`;
    lines.push(`DTSTART;VALUE=DATE:${compact}`, `DTEND;VALUE=DATE:${nextCompact}`);
  } else {
    lines.push(`DTSTART:${utcStamp(ev.startMs)}`, `DTEND:${utcStamp(ev.endMs)}`);
  }
  lines.push(`SUMMARY:${esc(ev.summary)}`);
  if (ev.description) lines.push(`DESCRIPTION:${esc(ev.description)}`);
  if (ev.location) lines.push(`LOCATION:${esc(ev.location)}`);
  if (ev.alarmMinutesBefore) {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(ev.summary)}`,
      `TRIGGER:-PT${ev.alarmMinutesBefore}M`,
      'END:VALARM',
    );
  }
  lines.push('END:VEVENT');
  return lines.join('\r\n');
}

/** Builds an offline .ics covering flights, hard cutoffs and the FAV LUX cancel deadline. */
export function buildTripIcs(): string {
  const events: IcsEvent[] = [];

  for (const day of SCHEDULE) {
    for (const item of day.items) {
      const startDate = new Date(zonedDateTimeToEpochMs(day.date, item.startTime, day.timezone));
      if (item.category === 'flight') {
        const startMs = startDate.getTime();
        const endMs = item.endTime
          ? zonedDateTimeToEpochMs(day.date, item.endTime, day.timezone)
          : startMs + 2.5 * 60 * 60 * 1000;
        events.push({
          uid: `${item.id}@powder-steam`,
          startMs,
          endMs,
          summary: `✈️ ${item.title}`,
          description: `Day ${day.dayNumber} · ${day.weekday} · ${day.headline}${item.subtitle ? `\n${item.subtitle}` : ''}`,
          location: day.legId === 'taipei' || day.legId === 'taoyuan' ? 'Taipei / Taoyuan' : 'Hokkaido',
          alarmMinutesBefore: 180,
        });
      }
      if (item.cutoff?.severity === 'hard') {
        const cutoffMs = zonedDateTimeToEpochMs(day.date, item.cutoff.time, day.timezone);
        events.push({
          uid: `${item.id}-cutoff@powder-steam`,
          startMs: cutoffMs - 15 * 60 * 1000,
          endMs: cutoffMs,
          summary: `🚨 HARD CUTOFF — ${item.title}`,
          description: `Cutoff ${item.cutoff.time}. ${item.title}`,
          alarmMinutesBefore: 30,
        });
      }
    }
  }

  events.push({
    uid: 'fav-lux-cancel@powder-steam',
    startMs: zonedDateTimeToEpochMs('2027-03-01', '09:00', 'Asia/Hong_Kong'),
    endMs: zonedDateTimeToEpochMs('2027-03-01', '09:15', 'Asia/Hong_Kong'),
    summary: '❌ Last day to cancel FAV LUX Sapporo Susukino booking',
    description: 'Free-cancellation deadline for FAV LUX Sapporo Susukino (Agoda 1811595694). Replaced by karaksa hotel Sapporo.',
    alarmMinutesBefore: 60,
  });

  events.sort((a, b) => a.startMs - b.startMs);

  const header = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Powder & Steam//Trip Companion//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(TRIP.title)}`,
    'X-WR-TIMEZONE:Asia/Hong_Kong',
  ].join('\r\n');

  const body = events.map(eventBlock).join('\r\n');
  const raw = `${header}\r\n${body}\r\nEND:VCALENDAR`;
  return raw.split('\r\n').map(fold).join('\r\n') + '\r\n';
}

/** Triggers a browser download of the trip .ics file. */
export function downloadTripIcs(): void {
  const ics = buildTripIcs();
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'operation-powder-steam-2027.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
