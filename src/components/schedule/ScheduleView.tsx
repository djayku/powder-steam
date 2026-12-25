'use client';

import { useEffect, useRef, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, dayPhoto } from '@/lib/photos';
import { buildGoogleRouteUrl } from '@/lib/maps';
import { Icon } from '@/components/ui/Icon';
import { ScheduleRow } from './ScheduleRow';

function todayDateString(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function ScheduleView() {
  const [selected, setSelected] = useState<number>(0);
  const [today, setToday] = useState<string>('');
  const touch = useRef<{ x: number; y: number } | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const t = todayDateString();
    setToday(t);
    const pending = window.localStorage.getItem('pending-day');
    if (pending !== null) {
      const n = Number(pending);
      window.localStorage.removeItem('pending-day');
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) {
        setSelected(n);
        return;
      }
    }
    const idx = SCHEDULE.findIndex((d) => d.date === t);
    if (idx >= 0) setSelected(idx);
  }, []);

  useEffect(() => {
    pillRefs.current[selected]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selected]);

  const day = SCHEDULE[selected]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;
  const navStops = day.items.filter((i) => i.nav);
  const routeUrl = navStops.length > 0 ? buildGoogleRouteUrl(navStops.map((i) => i.nav!)) : '';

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
              aria-label={`Day ${d.dayNumber}, ${d.weekday} ${d.date.slice(8, 10)}`}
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

      {/* Day route */}
      {routeUrl && (
        <a
          href={routeUrl}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-semibold active:opacity-90"
          style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
        >
          <Icon name="directions" size={17} />
          {navStops.length > 1 ? `Drive this day · ${navStops.length} stops` : 'Directions'}
        </a>
      )}

      {/* Stops */}
      <section className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {day.items.map((item) => (
          <ScheduleRow key={item.id} item={item} />
        ))}
      </section>
    </div>
  );
}
