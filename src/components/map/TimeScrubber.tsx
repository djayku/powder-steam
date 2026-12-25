'use client';

import { Icon } from '@/components/ui/Icon';
import { fmtMinutes } from '@/lib/daylight';
import type { StopPin } from '@/lib/stops';

interface TimeScrubberProps {
  min: number;
  max: number;
  t: number;
  onChange: (t: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  stops: StopPin[];
  status: string;
  tzLabel: string;
  /** Shown only for the live day. */
  live: boolean;
  onNow: () => void;
  isNow: boolean;
  skyLabel: string | null;
}

export function TimeScrubber({
  min, max, t, onChange, playing, onTogglePlay, stops, status, tzLabel, live, onNow, isNow, skyLabel,
}: TimeScrubberProps) {
  const span = Math.max(1, max - min);
  const pct = (v: number) => `${((v - min) / span) * 100}%`;
  return (
    <section
      aria-label="Scrub through the day"
      className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? 'Pause flythrough' : 'Play the day as a flythrough'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white active:scale-95"
          style={{ background: 'var(--glacier-blue)' }}
        >
          <Icon name={playing ? 'pause' : 'play'} size={19} strokeWidth={2.2} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[26px] font-semibold tabular-nums tracking-[-0.02em]">{fmtMinutes(t)}</span>
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">{tzLabel}</span>
            {skyLabel && <span className="ml-1 text-[11px] text-[var(--ink-muted)]">· {skyLabel}</span>}
          </p>
          <p className="mt-1 truncate text-[12px] text-[var(--ink-secondary)]" aria-live="polite">
            {status}
          </p>
        </div>
        {live && (
          <button
            type="button"
            onClick={onNow}
            aria-pressed={isNow}
            className="min-h-[44px] shrink-0 rounded-full border px-3.5 text-[12px] font-semibold active:scale-95"
            style={
              isNow
                ? { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)', borderColor: 'transparent' }
                : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
            }
          >
            Now
          </button>
        )}
      </div>

      <div className="relative mt-3 px-1">
        <div className="pointer-events-none absolute inset-x-1 top-1/2 h-5 -translate-y-1/2" aria-hidden="true">
          {stops
            .filter((s) => !s.side)
            .map((s) => (
              <span
                key={s.id}
                className="absolute top-0 h-5 w-[3px] -translate-x-1/2 rounded-full bg-[var(--border-strong)]"
                style={{ left: pct(s.startMin), opacity: s.startMin <= t ? 0.9 : 0.55 }}
              />
            ))}
        </div>
        <input
          type="range"
          className="ps-range relative w-full"
          min={min}
          max={max}
          step={1}
          value={Math.min(max, Math.max(min, t))}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Time of day"
          aria-valuetext={`${fmtMinutes(t)} — ${status}`}
        />
      </div>
      <div className="mt-0.5 flex justify-between px-1 text-[10px] tabular-nums text-[var(--ink-muted)]">
        <span>{fmtMinutes(min)}</span>
        <span>{fmtMinutes((min + max) / 2)}</span>
        <span>{fmtMinutes(max)}</span>
      </div>
    </section>
  );
}
