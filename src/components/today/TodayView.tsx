'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { asset, LEG_PHOTO, categoryMeta } from '@/lib/photos';
import { Icon } from '@/components/ui/Icon';
import { ScheduleRow } from '@/components/schedule/ScheduleRow';
import { TimeSimulator } from '@/components/shell/TimeSimulator';
import { buildGoogleMapsUrl } from '@/lib/maps';

const HKT_OFFSET = 8 * 3600 * 1000;
const JST_OFFSET = 9 * 3600 * 1000;

function wall(ms: number, offset: number) {
  return new Date(ms + offset);
}

function toMin(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function untilLabel(diffMs: number): string {
  const mins = Math.max(1, Math.round(diffMs / 60000));
  if (mins < 60) return `in ${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `in ${h}h` : `in ${h}h ${m}m`;
}

function shortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export function TodayView() {
  const [now, setNow] = useState<number | null>(null);
  const [simMs, setSimMs] = useLocalStorage<number | null>('sim-time', null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const refMs = simMs ?? now ?? new Date('2027-03-20T09:00:00+08:00').getTime();
  const jp = wall(refMs, JST_OFFSET);
  const hk = wall(refMs, HKT_OFFSET);
  const jpDate = jp.toISOString().slice(0, 10);

  const firstDay = SCHEDULE[0]!;
  const tripStartMs = new Date(`${TRIP.startDate}T00:00:00+08:00`).getTime();
  const daysToGo = Math.max(0, Math.ceil((tripStartMs - refMs) / 86400000));

  const exactDay = SCHEDULE.find((d) => d.date === jpDate);
  const nextDay = [...SCHEDULE].find((d) => d.date > jpDate);
  const isPost = jpDate > SCHEDULE[SCHEDULE.length - 1]!.date;
  const isPre = jpDate < firstDay.date;

  const clock = `HKT ${hk.toISOString().slice(11, 16)} · JST ${jp.toISOString().slice(11, 16)}`;

  /* ---------- Pre-trip ---------- */
  if (isPre) {
    return (
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-[28px]" style={{ height: 210 }}>
          <img
            src={asset('/photos/furano.jpg')}
            alt="Furano snow resort"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 35%, rgba(0,0,0,0.75) 100%)' }}
          />
          <div className="absolute inset-x-4 bottom-4 text-white">
            <p className="text-[12px] font-medium uppercase tracking-widest opacity-85">
              27 Mar – 5 Apr 2027 · 10 days
            </p>
            <h1 className="mt-1 text-[30px] font-semibold leading-none tracking-[-0.02em]">
              {daysToGo} days to go
            </h1>
            <p className="mt-1.5 text-[13px] opacity-90">
              Taipei · Furano · Sapporo · Taoyuan
            </p>
          </div>
        </div>

        <div>
          <h2 className="mb-2 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            The route
          </h2>
          <div className="space-y-2">
            {TRIP.legs.map((leg) => (
              <div
                key={leg.id}
                className="flex items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
              >
                <img
                  src={asset(LEG_PHOTO[leg.id] ?? '/photos/furano.jpg')}
                  alt=""
                  className="h-16 w-16 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium leading-tight">
                    {leg.name}{' '}
                    <span className="text-[12px] font-normal text-[var(--ink-muted)]">{leg.localName}</span>
                  </p>
                  <p className="mt-0.5 text-[12px] font-medium text-[var(--glacier-blue)]">
                    {shortDate(leg.startDate)} – {shortDate(leg.endDate)} · {leg.nights}n
                  </p>
                  <p className="truncate text-[12px] text-[var(--ink-muted)]">{leg.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-1 pt-1">
          <p className="text-[11px] text-[var(--ink-muted)]">{clock}</p>
          <TimeSimulator simMs={simMs} onChange={setSimMs} />
        </div>
      </div>
    );
  }

  /* ---------- Post-trip ---------- */
  if (isPost || !exactDay) {
    const fallbackDay = exactDay ?? [...SCHEDULE].reverse().find((d) => d.date <= jpDate);
    if (isPost) {
      return (
        <div className="space-y-4">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center">
            <Icon name="sparkle" size={28} className="mx-auto text-[var(--glacier-blue)]" />
            <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.01em]">Trip complete</h1>
            <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
              Taipei · Furano · Sapporo · Taoyuan — 10 days, one family.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[] as string[]}
          </div>
          <time className="block text-center text-[11px] text-[var(--ink-muted)]">{clock}</time>
        </div>
      );
    }
    return (
      <div className="rounded-3xl border border-[var(--border-subtle)] p-5">
        <p className="text-[13px] text-[var(--ink-muted)]">Rest day — no scheduled stops.</p>
        {fallbackDay && (
          <p className="mt-1 text-[13px]">Next: {shortDate(fallbackDay.date)} · {fallbackDay.headline}</p>
        )}
      </div>
    );
  }

  /* ---------- Live trip day ---------- */
  const day = exactDay;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;
  const offset = leg.timezone === 'Asia/Tokyo' ? JST_OFFSET : HKT_OFFSET;
  const local = wall(refMs, offset);
  const mins = local.getUTCHours() * 60 + local.getUTCMinutes();

  const items = [...day.items].sort((a, b) => toMin(a.startTime) - toMin(b.startTime));
  const nextItem = items.find((i) => toMin(i.startTime) > mins);
  const hardCutoff = items
    .filter((i) => i.cutoff?.severity === 'hard' && toMin(i.cutoff.time) >= mins)
    .sort((a, b) => toMin(a.cutoff!.time) - toMin(b.cutoff!.time))[0]?.cutoff;

  const dateLine = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(local);

  return (
    <div className="space-y-4">
      {/* Photo hero */}
      <div className="relative overflow-hidden rounded-[28px] bg-neutral-900" style={{ height: 190 }}>
        <img
          src={asset(LEG_PHOTO[leg.id] ?? '/photos/furano.jpg')}
          alt={leg.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0.72) 100%)' }}
        />
        <div className="absolute inset-x-4 bottom-3.5 text-white">
          <div className="flex items-center gap-1.5 text-[12px] font-medium opacity-90">
            <Icon name="pin" size={14} />
            <span>
              {leg.localName} · {dateLine}
            </span>
            <span className="ml-auto rounded-full bg-white/20 px-2.5 py-0.5 text-[11px]">
              Day {day.dayNumber} / {SCHEDULE.length}
            </span>
          </div>
          <h1 className="mt-1 text-[28px] font-semibold leading-none tracking-[-0.02em]">{leg.name}</h1>
        </div>
      </div>

      {/* Up next */}
      {nextItem ? (
        (() => {
          const meta = categoryMeta(nextItem.category);
          const targetMins = toMin(nextItem.startTime);
          const diffMs = (targetMins - mins) * 60000;
          const soon = diffMs <= 45 * 60000;
          return (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide"
                  style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
                >
                  {soon ? 'Starting soon' : 'Up next'}
                </span>
                <span className="text-[12px] text-[var(--ink-muted)]">{untilLabel(diffMs)}</span>
                {hardCutoff && (
                  <span
                    className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
                  >
                    <Icon name="alert" size={12} /> Back by {hardCutoff.time}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[30px] font-semibold leading-none tracking-[-0.02em]">
                    {nextItem.startTime}
                  </p>
                  <h2 className="mt-2 text-[17px] font-medium leading-snug">{nextItem.title}</h2>
                  {nextItem.subtitle && (
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-[var(--ink-muted)]">
                      {nextItem.subtitle}
                    </p>
                  )}
                </div>
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                  style={{ background: meta.bg, color: meta.fg }}
                >
                  <Icon name={meta.icon} size={22} />
                </span>
              </div>

              {nextItem.nav && (
                <a
                  href={buildGoogleMapsUrl(nextItem.nav)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3.5 flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white"
                  style={{ background: 'var(--glacier-blue)' }}
                >
                  <Icon name="directions" size={18} /> Directions
                </a>
              )}
            </div>
          );
        })()
      ) : (
        <div className="flex items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full"
            style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
          >
            <Icon name="check" size={20} />
          </span>
          <div>
            <p className="text-[15px] font-medium">Done for today</p>
            <p className="text-[12px] text-[var(--ink-muted)]">
              {nextDay ? `Tomorrow: ${nextDay.headline}` : 'Last night of the trip.'}
            </p>
          </div>
        </div>
      )}

      {/* Today's plan */}
      <section>
        <div className="mb-1.5 flex items-center justify-between px-1">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Today · {items.length} stops
          </h2>
          <Link href="/schedule" className="text-[13px] font-medium text-[var(--glacier-blue)]">
            Full day
          </Link>
        </div>
        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {items.map((item) => (
            <ScheduleRow key={item.id} item={item} dim={toMin(item.startTime) <= mins} />
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between px-1 pt-1">
        <p className="text-[11px] text-[var(--ink-muted)]">{clock}</p>
        <TimeSimulator simMs={simMs} onChange={setSimMs} />
      </div>
    </div>
  );
}
