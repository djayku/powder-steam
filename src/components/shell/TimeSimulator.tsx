'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SCHEDULE } from '@/data/schedule';
import { zonedDateTimeToEpochMs } from '@/lib/time';
import { Sheet } from '@/components/ui/Card';

interface TimeSimulatorProps {
  simMs: number | null;
  onChange: (ms: number | null) => void;
}

function toTimeLabel(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Time-Travel Simulator: preview any trip day/hour on Today. */
export function TimeSimulator({ simMs, onChange }: TimeSimulatorProps) {
  const [open, setOpen] = useState(false);
  const [dayDate, setDayDate] = useState(SCHEDULE[0]!.date);
  const [hour, setHour] = useState(9);

  // Sync controls to the currently simulated moment when opening.
  useEffect(() => {
    if (!open) return;
    if (simMs !== null) {
      const d = new Date(simMs);
      // Find the trip day whose local date matches the simulated instant's best guess.
      const hkDate = new Date(simMs + 8 * 3600 * 1000).toISOString().slice(0, 10);
      const match =
        SCHEDULE.find((day) => day.date === hkDate) ?? SCHEDULE[0]!;
      setDayDate(match.date);
      const localMs = simMs + (match.timezone === 'Asia/Tokyo' ? 9 : 8) * 3600 * 1000;
      const ld = new Date(localMs);
      setHour(ld.getUTCHours() + ld.getUTCMinutes() / 60);
    } else {
      setDayDate(SCHEDULE[0]!.date);
      setHour(9);
    }
  }, [open, simMs]);

  const selectedDay = SCHEDULE.find((d) => d.date === dayDate) ?? SCHEDULE[0]!;

  const apply = () => {
    const h = Math.floor(hour);
    const m = Math.round((hour - h) * 60);
    const ms = zonedDateTimeToEpochMs(
      selectedDay.date,
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
      selectedDay.timezone,
    );
    onChange(ms);
    setOpen(false);
  };

  const simDay = simMs !== null
    ? SCHEDULE.find((d) => d.date === new Date(simMs + 8 * 3600 * 1000).toISOString().slice(0, 10)) ?? null
    : null;
  const simLabel =
    simMs !== null && simDay
      ? `Day ${simDay.dayNumber} · ${toTimeLabel(hour)} ${simDay.timezone === 'Asia/Tokyo' ? 'JST' : 'CST'}`
      : null;

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[11px] font-extrabold text-[var(--ink-secondary)] active:scale-[0.97]"
        >
          🕰 Time Travel
        </button>
        {simMs !== null && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[var(--onsen-amber)] px-3 text-[11px] font-extrabold text-white active:scale-[0.97]"
          >
            Simulated {simDay ? `· Day ${simDay.dayNumber}` : ''} · Exit
          </button>
        )}
        {simMs !== null && simLabel && (
          <span className="sr-only" role="status">
            Simulating {simLabel}
          </span>
        )}
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title="🕰 Time-Travel Simulator">
        <div className="space-y-4">
          <p className="text-sm text-[var(--ink-secondary)]">
            Preview Today for any trip day and hour — nothing is scheduled or sent.
          </p>

          <div>
            <h3 className="mb-2 text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
              Trip day
            </h3>
            <div className="grid grid-cols-5 gap-1.5">
              {SCHEDULE.map((day) => {
                const active = day.date === dayDate;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setDayDate(day.date)}
                    className={`min-h-[48px] rounded-xl border px-1 text-center transition-all active:scale-[0.96] ${
                      active
                        ? 'border-[var(--glacier-blue)] bg-[var(--glacier-blue)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span className="block text-sm font-black">{day.dayNumber}</span>
                    <span className="block text-[10px] font-bold opacity-80">{day.weekday}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                Local time ({selectedDay.timezone === 'Asia/Tokyo' ? 'JST' : 'CST'})
              </h3>
              <span className="tabular-nums text-lg font-black text-[var(--ink-primary)]">
                {toTimeLabel(hour)}
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={23}
              step={0.25}
              value={hour}
              aria-label="Time of day"
              onChange={(e) => setHour(Number(e.target.value))}
              className="w-full accent-[var(--glacier-blue)]"
            />
            <div className="mt-1 flex justify-between text-[10px] font-bold text-[var(--ink-muted)]">
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className="min-h-[48px] flex-1 rounded-xl border border-[var(--border-subtle)] text-sm font-extrabold text-[var(--ink-secondary)]"
            >
              Live time
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={apply}
              className="min-h-[48px] flex-1 rounded-xl bg-[var(--glacier-blue)] text-sm font-extrabold text-white"
            >
              Simulate {selectedDay.weekday} {toTimeLabel(hour)}
            </motion.button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
