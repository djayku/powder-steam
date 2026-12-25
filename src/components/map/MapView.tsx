'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { SCHEDULE } from '@/data/schedule';
import { formatShortDate, getDefaultScheduleDate, getTimeZoneShortLabel } from '@/lib/time';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StaggerItem, StaggerList } from '@/components/ui/MotionPrimitives';
import { RouteSchematic } from './RouteSchematic';
import { DriveGuardrails } from './DriveGuardrails';
import { NavStopCard, type MapStopEntry } from './NavStopCard';
import type { LegId, TripDay } from '@/types/trip';

type DayFilter = 'all' | 'driving';

function buildDayStops(day: TripDay): MapStopEntry[] {
  const stops: MapStopEntry[] = [];
  const seenKeys = new Map<string, number>();

  for (const item of day.items) {
    if (!item.nav) continue;
    const key = `${item.nav.lat.toFixed(4)},${item.nav.lng.toFixed(4)}|${item.nav.queryEn}`;
    const existingIdx = seenKeys.get(key);

    if (existingIdx !== undefined) {
      const existing = stops[existingIdx]!;
      stops[existingIdx] = {
        ...existing,
        endTime: item.endTime ?? existing.endTime,
        cutoff: existing.cutoff ?? item.cutoff,
        guardrail: existing.guardrail ?? item.guardrail,
        planB: existing.planB ?? item.planB,
        nav: {
          ...existing.nav,
          driveMinsFromPrev:
            existing.nav.driveMinsFromPrev ?? item.nav.driveMinsFromPrev,
          parkingNote: existing.nav.parkingNote ?? item.nav.parkingNote,
          phone:
            existing.nav.phone && existing.nav.phone !== 'TBD'
              ? existing.nav.phone
              : item.nav.phone ?? existing.nav.phone,
          mapCode:
            existing.nav.mapCode && existing.nav.mapCode !== 'TBD'
              ? existing.nav.mapCode
              : item.nav.mapCode ?? existing.nav.mapCode,
        },
      };
      continue;
    }

    seenKeys.set(key, stops.length);
    stops.push({
      id: item.id,
      index: stops.length + 1,
      startTime: item.startTime,
      endTime: item.endTime,
      title: item.title,
      category: item.category,
      nav: item.nav,
      cutoff: item.cutoff,
      guardrail: item.guardrail,
      planB: item.planB,
    });
  }

  return stops;
}

export function MapView() {
  const [filter, setFilter] = useState<DayFilter>('all');
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getDefaultScheduleDate(new Date(), SCHEDULE),
  );

  const visibleDays = useMemo(() => {
    if (filter === 'driving') {
      return SCHEDULE.filter((d) => d.drivingDay);
    }
    return SCHEDULE;
  }, [filter]);

  const activeDay = useMemo(() => {
    const match = visibleDays.find((d) => d.date === selectedDate);
    return match ?? visibleDays[0] ?? SCHEDULE[0]!;
  }, [visibleDays, selectedDate]);

  const stops = useMemo(() => buildDayStops(activeDay), [activeDay]);

  const handleSelectLeg = (legId: LegId) => {
    const firstInLeg = SCHEDULE.find((d) => d.legId === legId);
    if (!firstInLeg) return;
    if (filter === 'driving' && !firstInLeg.drivingDay) {
      setFilter('all');
    }
    setSelectedDate(firstInLeg.date);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--glacier-blue)]">
            Hokkaido &amp; Taiwan Navigation
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            Map &amp; Drives
          </h1>
        </div>
        <Badge tone={activeDay.drivingDay ? 'glacier' : 'amber'} size="sm">
          {activeDay.drivingDay ? '4WD Drive Day' : 'City / Transit'}
        </Badge>
      </div>

      {/* Static SVG/CSS Route Schematic */}
      <RouteSchematic activeLeg={activeDay.legId} onSelectLeg={handleSelectLeg} />

      {/* Garage Clearance, CTS Return & Offline Maps Guardrails */}
      <DriveGuardrails />

      {/* Filter: All Days vs Hokkaido Driving Days */}
      <SegmentedControl<DayFilter>
        ariaLabel="Filter map days"
        layoutId="map-day-filter"
        value={filter}
        onChange={(next) => {
          setFilter(next);
          if (next === 'driving') {
            const stillVisible = SCHEDULE.some(
              (d) => d.drivingDay && d.date === selectedDate,
            );
            if (!stillVisible) {
              const firstDrive = SCHEDULE.find((d) => d.drivingDay);
              if (firstDrive) setSelectedDate(firstDrive.date);
            }
          }
        }}
        options={[
          { value: 'all', label: 'All Days', count: SCHEDULE.length },
          {
            value: 'driving',
            label: 'Hokkaido Drives',
            count: SCHEDULE.filter((d) => d.drivingDay).length,
          },
        ]}
      />

      {/* Day selector pills */}
      <div
        className="-mx-4 overflow-x-auto px-4 pb-1 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: 'pan-x' }}
        role="tablist"
        aria-label="Select trip day for map stops"
      >
        <div className="flex w-max items-center gap-2">
          {visibleDays.map((day) => {
            const active = day.date === activeDay.date;
            return (
              <button
                key={day.date}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDate(day.date)}
                className={`relative flex min-h-[54px] min-w-[68px] flex-col items-center justify-center rounded-2xl border px-2.5 py-1.5 transition-colors active:scale-[0.96] ${
                  active
                    ? 'border-[var(--alpine-navy)] text-white dark:border-[var(--glacier-blue)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="map-active-day-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 -z-10 rounded-2xl bg-[var(--alpine-navy)] dark:bg-[var(--glacier-blue)]"
                  />
                )}
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide ${
                    active ? 'text-white/75' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  D{day.dayNumber} · {day.weekday}
                </span>
                <span className="tabular-nums mt-0.5 text-xs font-bold">
                  {formatShortDate(day.date)}
                </span>
                <span className="mt-1 flex items-center gap-1">
                  {day.drivingDay && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-[var(--warm-yellow)]' : 'bg-[var(--glacier-blue)]'
                      }`}
                    />
                  )}
                  {day.items.some((i) => i.cutoff?.severity === 'hard') && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--cutoff-vermilion)]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[var(--ink-primary)]">
            Day {activeDay.dayNumber} · {activeDay.headline}
          </p>
          <p className="tabular-nums text-[11px] text-[var(--ink-muted)]">
            {stops.length} nav {stops.length === 1 ? 'stop' : 'stops'} ·{' '}
            {getTimeZoneShortLabel(activeDay.timezone)}
          </p>
        </div>
      </div>

      {/* Staggered Stop Cards */}
      <StaggerList keyId={activeDay.date} className="space-y-3">
        {stops.map((stop) => (
          <StaggerItem key={stop.id}>
            <NavStopCard stop={stop} />
          </StaggerItem>
        ))}
      </StaggerList>
    </div>
  );
}
