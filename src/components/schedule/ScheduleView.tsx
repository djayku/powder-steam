'use client';

import { useEffect, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, dayPhoto } from '@/lib/photos';
import { ScheduleRow } from './ScheduleRow';

function todayDateString(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function ScheduleView() {
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    const today = todayDateString();
    const idx = SCHEDULE.findIndex((d) => d.date === today);
    if (idx >= 0) setSelected(idx);
  }, []);

  const day = SCHEDULE[selected]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;

  return (
    <div className="space-y-3">
      {/* Day pills */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SCHEDULE.map((d, idx) => {
          const active = idx === selected;
          const dateNum = d.date.slice(8, 10);
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelected(idx)}
              aria-pressed={active}
              className="flex h-[62px] w-[52px] shrink-0 flex-col items-center justify-center rounded-full border transition-colors"
              style={
                active
                  ? { background: 'var(--glacier-blue)', borderColor: 'var(--glacier-blue)', color: '#fff' }
                  : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
              }
            >
              <span className="text-[10px] font-medium uppercase opacity-80">{d.weekday}</span>
              <span className="text-[17px] font-semibold leading-tight tabular-nums">{dateNum}</span>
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

      {/* Stops */}
      <section className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        {day.items.map((item) => (
          <ScheduleRow key={item.id} item={item} />
        ))}
      </section>

      <p className="px-1 pt-1 text-[11px] text-[var(--ink-muted)]">
        Tap any stop for address, cutoff notes &amp; Google Maps directions.
      </p>
    </div>
  );
}
