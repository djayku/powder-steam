'use client';

import type { DayTimeline, TimelinePosition } from '@/lib/timeline';
import type { StopPin } from '@/lib/stops';
import { boundsOf, type LngLat } from '@/lib/geo';
import { categoryMeta } from '@/lib/photos';

const W = 360;
const H = 300;
const PAD = 38;

/** Tile-free fallback: the day's route drawn as a crisp SVG so it still works with zero signal or no WebGL. */
export function RouteSchematic({
  stops,
  timeline,
  position,
  selectedId,
  onSelect,
  reason = 'offline',
}: {
  stops: StopPin[];
  timeline: DayTimeline;
  position: TimelinePosition;
  selectedId: string | null;
  onSelect: (id: string) => void;
  reason?: 'offline' | 'manual';
}) {
  const pts: LngLat[] = stops.map((s) => [s.lng, s.lat]);
  timeline.legs.forEach((l) => l?.coords.forEach((c) => pts.push(c)));
  const b = boundsOf(pts);

  if (!b || stops.length === 0) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--alpine-navy-soft)] px-6 text-center">
        <p className="text-[14px] font-semibold text-[var(--ink-primary)]">No pinned route for this day</p>
        <p className="mt-1 text-[12px] text-[var(--ink-muted)]">Select another day above to inspect its route.</p>
      </div>
    );
  }

  const midLat = (b[0][1] + b[1][1]) / 2;
  const kx = Math.cos((midLat * Math.PI) / 180);
  const spanX = Math.max(1e-4, (b[1][0] - b[0][0]) * kx);
  const spanY = Math.max(1e-4, b[1][1] - b[0][1]);
  const scale = Math.min((W - PAD * 2) / spanX, (H - PAD * 2) / spanY);
  const offX = (W - spanX * scale) / 2;
  const offY = (H - spanY * scale) / 2;
  const px = (p: LngLat): [number, number] => [offX + (p[0] - b[0][0]) * kx * scale, offY + (b[1][1] - p[1]) * scale];
  const path = (coords: LngLat[]) =>
    coords.map((c, i) => `${i ? 'L' : 'M'}${px(c)[0].toFixed(1)},${px(c)[1].toFixed(1)}`).join('');
  const [mx, my] = px(position.point);

  return (
    <div className="relative h-full w-full bg-[var(--alpine-navy-soft)]">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label="Offline route diagram for this day">
        {timeline.legs.map((leg, i) =>
          leg ? (
            <path
              key={leg.key}
              d={path(leg.coords)}
              fill="none"
              stroke={i < position.nodeIndex || position.legIndex === i ? 'var(--glacier-blue)' : '#7b93b8'}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={leg.mode === 'flight' ? '2 7' : leg.mode === 'walk' ? '1 6' : undefined}
            />
          ) : null,
        )}
        {stops.map((s) => {
          const [x, y] = px([s.lng, s.lat]);
          const sel = s.id === selectedId;
          return (
            <g
              key={s.id}
              transform={`translate(${x} ${y})`}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(s.id);
                }
              }}
              tabIndex={0}
              style={{ cursor: 'pointer', outline: 'none' }}
              role="button"
              aria-pressed={sel}
              aria-label={`${s.n}. ${s.item.title}`}
            >
              {/* Invisible 44px-equivalent touch halo */}
              <circle r={22} fill="transparent" />
              <circle r={sel ? 17 : 14} fill={categoryMeta(s.item.category).fg} stroke="#fff" strokeWidth={3} />
              <text textAnchor="middle" dy="4.5" fontSize="13" fontWeight="700" fill="#fff">
                {s.n}
              </text>
            </g>
          );
        })}
        <circle cx={mx} cy={my} r={7} fill="#1a73e8" stroke="#fff" strokeWidth={3} />
      </svg>
      <p className="absolute inset-x-0 bottom-8 mx-auto w-fit rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-medium text-[var(--ink-muted)] shadow-xs backdrop-blur-md">
        {reason === 'manual' ? 'Offline route diagram' : 'Offline diagram — map tiles unavailable'}
      </p>
    </div>
  );
}
