'use client';

import { useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, LEG_PHOTO, categoryMeta } from '@/lib/photos';
import { Icon } from '@/components/ui/Icon';
import {
  buildGoogleDirectionsUrl,
  buildGoogleMapsUrl,
} from '@/lib/maps';

export function MapView() {
  const [selected, setSelected] = useState<number>(0);
  const day = SCHEDULE[selected]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;

  const stops = day.items.filter((i) => i.nav);
  const focus = stops[0]?.nav;

  return (
    <div className="space-y-3">
      {/* Day pills */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SCHEDULE.map((d, idx) => {
          const active = idx === selected;
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelected(idx)}
              aria-pressed={active}
              className="h-9 shrink-0 rounded-full border px-3.5 text-[12px] font-medium transition-colors"
              style={
                active
                  ? { background: 'var(--glacier-blue)', borderColor: 'var(--glacier-blue)', color: '#fff' }
                  : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
              }
            >
              Day {d.dayNumber}
            </button>
          );
        })}
      </div>

      {/* Embedded Google Map */}
      {focus ? (
        <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
          <iframe
            title={`Google Map — ${focus.nameLocal}`}
            src={`https://www.google.com/maps?q=${focus.lat},${focus.lng}&hl=en&z=12&output=embed`}
            className="h-[240px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--border-subtle)] p-5 text-[13px] text-[var(--ink-muted)]">
          No pinned stops on this day — enjoy the drive.
        </div>
      )}

      {/* Stops */}
      <section>
        <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {leg.name} · {stops.length} pinned {stops.length === 1 ? 'stop' : 'stops'}
        </h2>
        <div className="space-y-2">
          {stops.map((item) => {
            const nav = item.nav!;
            const meta = categoryMeta(item.category);
            return (
              <div
                key={item.id}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ background: meta.bg, color: meta.fg }}
                  >
                    <Icon name={meta.icon} size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium leading-snug">{item.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-[var(--ink-muted)]">
                      {nav.nameLocal} · {nav.addressLocal}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] font-medium tabular-nums text-[var(--ink-muted)]">
                    {item.startTime}
                  </span>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <a
                    href={buildGoogleDirectionsUrl(nav)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-white"
                    style={{ background: 'var(--glacier-blue)' }}
                  >
                    <Icon name="directions" size={15} /> Directions
                  </a>
                  <a
                    href={buildGoogleMapsUrl(nav)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <Icon name="search" size={14} /> Maps
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Route overview */}
      <section>
        <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          The route
        </h2>
        <div className="space-y-2">
          {TRIP.legs.map((l) => (
            <div
              key={l.id}
              className="flex items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
            >
              <img
                src={asset(LEG_PHOTO[l.id] ?? '/photos/furano.jpg')}
                alt=""
                className="h-14 w-14 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium leading-tight">
                  {l.name}{' '}
                  <span className="text-[12px] font-normal text-[var(--ink-muted)]">{l.localName}</span>
                </p>
                <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                  {l.startDate.slice(5).replace('-', '/')} – {l.endDate.slice(5).replace('-', '/')} · {l.nights}n
                </p>
              </div>
              <Icon name="chevronRight" size={16} className="shrink-0 text-[var(--ink-muted)]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
