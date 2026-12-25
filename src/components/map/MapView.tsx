'use client';

import { useEffect, useRef, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, LEG_PHOTO, categoryMeta } from '@/lib/photos';
import { Icon } from '@/components/ui/Icon';
import {
  buildGoogleDirectionsUrl,
  buildGoogleMapsUrl,
  buildGoogleRouteUrl,
} from '@/lib/maps';

function todayDateString(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function MapView() {
  const [selected, setSelected] = useState<number>(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const idx = SCHEDULE.findIndex((d) => d.date === todayDateString());
    if (idx >= 0) setSelected(idx);
  }, []);

  const day = SCHEDULE[selected]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;

  const stops = day.items.filter((i) => i.nav);
  const focus = stops[0]?.nav;
  const last = stops[stops.length - 1]?.nav;
  const routeUrl = stops.length > 0 ? buildGoogleRouteUrl(stops.map((i) => i.nav!)) : '';

  const mapSrc =
    stops.length > 1 && focus && last
      ? `https://maps.google.com/maps?saddr=${focus.lat},${focus.lng}&daddr=${last.lat},${last.lng}&hl=en&output=embed`
      : focus
        ? `https://www.google.com/maps?q=${focus.lat},${focus.lng}&hl=en&z=12&output=embed`
        : '';

  const jumpToLeg = (legId: string) => {
    const idx = SCHEDULE.findIndex((d) => d.legId === legId);
    if (idx >= 0) {
      setSelected(idx);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelected(idx)}
              aria-pressed={active}
              className="h-11 shrink-0 rounded-full border px-4 text-[12px] font-medium transition-all duration-200 active:scale-95"
              style={
                active
                  ? { background: 'var(--glacier-blue)', borderColor: 'var(--glacier-blue)', color: '#fff' }
                  : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
              }
            >
              {d.weekday} {d.date.slice(8, 10)}
            </button>
          );
        })}
      </div>

      {/* Embedded Google Map */}
      {mapSrc ? (
        <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
          <iframe
            key={mapSrc}
            title={`Google Map — ${day.headline}`}
            src={mapSrc}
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

      {routeUrl && (
        <a
          href={routeUrl}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white active:opacity-90"
          style={{ background: 'var(--glacier-blue)' }}
        >
          <Icon name="directions" size={17} />
          {stops.length > 1 ? `Drive this day · ${stops.length} stops` : 'Directions'}
        </a>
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
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-white active:opacity-90"
                    style={{ background: 'var(--glacier-blue)' }}
                  >
                    <Icon name="directions" size={15} /> Directions
                  </a>
                  <a
                    href={buildGoogleMapsUrl(nav)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-[13px] font-medium"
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
            <button
              key={l.id}
              type="button"
              onClick={() => jumpToLeg(l.id)}
              className="flex w-full items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-left active:scale-[0.99]"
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
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
