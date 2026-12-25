'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, dayPhoto } from '@/lib/photos';
import { buildGoogleRouteUrl } from '@/lib/maps';
import { Icon } from '@/components/ui/Icon';
import { DayContext } from '@/components/context/DayContext';
import { useTripClock } from '@/hooks/useTripClock';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ScheduleRow } from './ScheduleRow';

function tripDateString(ms: number): string {
  const jpDate = new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const jpMatch = SCHEDULE.find((d) => d.date === jpDate && d.timezone === 'Asia/Tokyo');
  if (jpMatch) return jpDate;
  return new Date(ms + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

export function ScheduleView() {
  const clock = useTripClock(30000);
  const [selected, setSelected] = useState<number>(0);
  const [planBSwaps, setPlanBSwaps] = useLocalStorage<Record<string, boolean>>('planb-swaps', {});
  const initialised = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const today = clock.nowMs !== null ? tripDateString(clock.nowMs) : '';

  useEffect(() => {
    if (initialised.current) return;

    const params = new URLSearchParams(window.location.search);
    const qDay = params.get('day');
    if (qDay !== null) {
      const n = Number(qDay);
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) {
        setSelected(n);
        initialised.current = true;
        return;
      }
    }

    const pending = window.localStorage.getItem('pending-day');
    if (pending !== null) {
      const n = Number(pending);
      window.localStorage.removeItem('pending-day');
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) {
        setSelected(n);
        initialised.current = true;
        return;
      }
    }

    if (!clock.ready || !today) return;
    initialised.current = true;
    const idx = SCHEDULE.findIndex((d) => d.date === today);
    if (idx >= 0) setSelected(idx);
  }, [clock.ready, today]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pillRefs.current[selected]?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [selected]);

  const day = SCHEDULE[selected]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;
  const navStops = day.items
    .map((i) => (i.planB && planBSwaps[i.id] ? (i.planB.nav ?? i.nav) : i.nav))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const routeUrl = navStops.length > 0 ? buildGoogleRouteUrl(navStops) : '';

  const togglePlanB = (id: string) => {
    setPlanBSwaps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="view-enter space-y-3"
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) touch.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const s = touch.current;
        const t = e.changedTouches[0];
        touch.current = null;
        if (!s || !t) return;
        const dx = t.clientX - s.x;
        const dy = t.clientY - s.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
          setSelected((i) => Math.min(SCHEDULE.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
        }
      }}
    >
      {/* Day pills */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SCHEDULE.map((d, idx) => {
          const active = idx === selected;
          const isToday = d.date === today;
          return (
            <button
              key={d.date}
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => setSelected(idx)}
              aria-pressed={active}
              aria-label={`Day ${d.dayNumber}, ${d.weekday} ${d.date.slice(8, 10)}${isToday ? ' (today)' : ''}`}
              className="flex h-[62px] w-[52px] shrink-0 flex-col items-center justify-center rounded-full border transition-all duration-200 active:scale-95"
              style={
                active
                  ? { background: 'var(--glacier-blue)', borderColor: 'var(--glacier-blue)', color: '#fff' }
                  : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
              }
            >
              <span className="text-[10px] font-medium uppercase opacity-80">{d.weekday}</span>
              <span className="text-[17px] font-semibold leading-tight tabular-nums">{d.date.slice(8, 10)}</span>
              {isToday && (
                <span
                  className="mt-0.5 h-1 w-1 rounded-full"
                  style={{ background: active ? '#fff' : 'var(--glacier-blue)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Day hero */}
      <div className="relative overflow-hidden rounded-[28px] bg-neutral-900" style={{ height: 132 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(dayPhoto(day.legId, day.headline))}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 20%, rgba(0,0,0,0.7) 100%)' }}
        />
        <div className="absolute inset-x-4 bottom-3 text-white">
          <p className="text-[11px] font-medium uppercase tracking-widest opacity-85">
            Day {day.dayNumber} · {day.weekday} · {leg.name} {leg.localName}
          </p>
          <h1 className="mt-0.5 line-clamp-2 text-[18px] font-semibold leading-snug tracking-[-0.01em]">
            {day.headline}
          </h1>
        </div>
      </div>

      {/* Weather, daylight & after-dark driving context */}
      <DayContext day={day} />

      {/* Map / Drive Mode / Google Route actions */}
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/map?day=${selected}`}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold active:opacity-90"
          style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
        >
          <Icon name="route" size={16} /> Scrub on Map
        </Link>
        {navStops.length > 0 && (
          <Link
            href={`/drive?day=${selected}`}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[13px] font-semibold text-[var(--ink-primary)] active:scale-95"
          >
            <Icon name="car" size={16} /> Drive mode
          </Link>
        )}
      </div>

      {routeUrl && (
        <a
          href={routeUrl}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-full text-[13px] font-semibold text-white active:opacity-90"
          style={{ background: 'var(--glacier-blue)' }}
        >
          <Icon name="directions" size={16} />
          {navStops.length > 1 ? `Google Maps route · ${navStops.length} stops` : 'Directions in Google Maps'}
        </a>
      )}

      {/* Stops */}
      <section className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {day.items.map((item) => (
          <ScheduleRow
            key={item.id}
            item={item}
            swapped={Boolean(planBSwaps[item.id])}
            onTogglePlanB={item.planB ? () => togglePlanB(item.id) : undefined}
          />
        ))}
      </section>
    </div>
  );
}
