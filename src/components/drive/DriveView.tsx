'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { Icon } from '@/components/ui/Icon';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { useTripClock } from '@/hooks/useTripClock';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useGeolocation } from '@/hooks/useGeolocation';
import { dayStops, type StopPin } from '@/lib/stops';
import { buildTimeline, afterDarkDrives } from '@/lib/timeline';
import { daylightFor, fmtMinutes } from '@/lib/daylight';
import { distanceM } from '@/lib/geo';
import { PLACES } from '@/lib/places';
import { categoryMeta } from '@/lib/photos';
import { buildGoogleDirectionsUrl, copyTextToClipboard } from '@/lib/maps';
import { getTimeZoneShortLabel, zonedDateTimeToEpochMs } from '@/lib/time';

function isUsableValue(v?: string): v is string {
  return Boolean(v && v.trim() !== '' && v !== 'TBD' && v !== 'N/A');
}

function findStopLocation(stopId: string): { dayIdx: number; stopId: string } | null {
  for (let d = 0; d < SCHEDULE.length; d++) {
    const day = SCHEDULE[d]!;
    if (day.items.some((i) => i.id === stopId && i.nav)) {
      return { dayIdx: d, stopId };
    }
  }
  return null;
}

function localDateFor(ms: number, offsetMin = 540): string {
  return new Date(ms + offsetMin * 60000).toISOString().slice(0, 10);
}

function localMinutesFor(ms: number, offsetMin: number): number {
  const m = Math.floor(ms / 60000) + offsetMin;
  return ((m % 1440) + 1440) % 1440;
}

export function DriveView() {
  const searchParams = useSearchParams();
  const stopParam = searchParams.get('stop');
  const dayParam = searchParams.get('day');

  const clock = useTripClock(15000);
  const geo = useGeolocation();
  const [wakeDesired, setWakeDesired] = useState(true);
  const wake = useWakeLock(wakeDesired);

  const [dayIdx, setDayIdx] = useState<number>(() => {
    if (stopParam) {
      const hit = findStopLocation(stopParam);
      if (hit) return hit.dayIdx;
    }
    if (dayParam !== null) {
      const n = Number(dayParam);
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) return n;
    }
    return 1; // Default to Day 2 (first Hokkaido driving day) if pre-trip
  });

  const [selectedStopId, setSelectedStopId] = useState<string | null>(() => {
    if (stopParam) {
      const hit = findStopLocation(stopParam);
      if (hit) return hit.stopId;
    }
    return null;
  });

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const initialised = useRef(Boolean(stopParam || dayParam !== null));

  // Sync URL ?stop= or ?day= changes
  useEffect(() => {
    if (stopParam) {
      const hit = findStopLocation(stopParam);
      if (hit) {
        setDayIdx(hit.dayIdx);
        setSelectedStopId(hit.stopId);
        initialised.current = true;
        return;
      }
    }
    if (dayParam !== null) {
      const n = Number(dayParam);
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) {
        setDayIdx(n);
        setSelectedStopId(null);
        initialised.current = true;
      }
    }
  }, [stopParam, dayParam]);

  // If no explicit param, default to today's next nav stop when clock is ready
  useEffect(() => {
    if (initialised.current || !clock.ready || clock.nowMs === null) return;
    initialised.current = true;
    const jpDate = localDateFor(clock.nowMs, 540);
    const idx = SCHEDULE.findIndex((d) => d.date === jpDate);
    if (idx >= 0) {
      const d = SCHEDULE[idx]!;
      const mins = localMinutesFor(clock.nowMs, PLACES[d.legId].offsetMin);
      const stopsForDay = dayStops(d);
      const upcoming = stopsForDay.find((s) => s.startMin >= mins) ?? stopsForDay[stopsForDay.length - 1];
      setDayIdx(idx);
      if (upcoming) setSelectedStopId(upcoming.id);
    }
  }, [clock.ready, clock.nowMs]);

  const day = SCHEDULE[dayIdx]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;
  const stops = useMemo(() => dayStops(day), [day]);
  const timeline = useMemo(() => buildTimeline(day), [day]);
  const daylight = useMemo(() => daylightFor(day.date, day.legId), [day.date, day.legId]);
  const darkDrives = useMemo(
    () => (daylight ? afterDarkDrives(timeline, daylight.sunset) : []),
    [timeline, daylight],
  );

  const stopIdx = useMemo(() => {
    if (stops.length === 0) return -1;
    if (!selectedStopId) return 0;
    const found = stops.findIndex((s) => s.id === selectedStopId);
    return found >= 0 ? found : 0;
  }, [stops, selectedStopId]);

  const stop: StopPin | null = stopIdx >= 0 ? stops[stopIdx]! : null;

  const arrivingLeg = useMemo(() => {
    if (!stop) return null;
    const nodeIdx = timeline.nodes.findIndex((n) => n.itemId === stop.id && n.kind !== 'flight-from');
    return nodeIdx > 0 ? timeline.legs[nodeIdx - 1] ?? null : null;
  }, [stop, timeline]);

  const isAfterDarkArrival = useMemo(
    () => (stop ? darkDrives.some((d) => d.itemId === stop.id) : false),
    [stop, darkDrives],
  );

  const copyField = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedField(key);
      window.setTimeout(() => setCopiedField((cur) => (cur === key ? null : cur)), 1800);
    }
  };

  // Cutoff countdown (active when viewing today or simulated day)
  const cutoffInfo = useMemo(() => {
    if (!stop?.item.cutoff || clock.nowMs === null) return null;
    const cutoffMs = zonedDateTimeToEpochMs(day.date, stop.item.cutoff.time, day.timezone);
    const diffMin = Math.round((cutoffMs - clock.nowMs) / 60000);
    const sameDay = localDateFor(clock.nowMs, PLACES[day.legId].offsetMin) === day.date;
    // Buffer ring: 120-min window draining toward 0
    const windowMins = 120;
    const remaining = Math.max(0, Math.min(windowMins, diffMin));
    const urgency: 'calm' | 'warn' | 'urgent' | 'passed' =
      !sameDay ? 'calm' : diffMin <= 0 ? 'passed' : diffMin <= 30 ? 'urgent' : diffMin <= 75 ? 'warn' : 'calm';
    return { diffMin, sameDay, remaining, windowMins, urgency };
  }, [stop, clock.nowMs, day.date, day.timezone, day.legId]);

  // Distance + nearest stop from live GPS
  const distKm = useMemo(() => {
    if (!geo.pos || !stop) return null;
    return distanceM([geo.pos.lng, geo.pos.lat], [stop.lng, stop.lat]) / 1000;
  }, [geo.pos, stop]);

  const nearestStop = useMemo(() => {
    if (!geo.pos || stops.length < 2) return null;
    let best: { stop: StopPin; m: number } | null = null;
    for (const s of stops) {
      const m = distanceM([geo.pos.lng, geo.pos.lat], [s.lng, s.lat]);
      if (!best || m < best.m) best = { stop: s, m };
    }
    return best && stop && best.stop.id !== stop.id ? best : null;
  }, [geo.pos, stops, stop]);

  const speedKmh = geo.pos?.speed != null && geo.pos.speed >= 0 ? Math.round(geo.pos.speed * 3.6) : null;
  const tzLabel = getTimeZoneShortLabel(day.timezone);

  const nav = stop?.item.nav;
  const hasPhone = isUsableValue(nav?.phone);
  const hasMapCode = isUsableValue(nav?.mapCode);
  const meta = stop ? categoryMeta(stop.item.category) : null;

  return (
    <div className="view-enter space-y-3.5 pb-4">
      {/* Top bar: Back to Map + Wake Lock + GPS */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/map?day=${dayIdx}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-semibold text-[var(--ink-primary)] active:scale-95"
        >
          <Icon name="chevronLeft" size={16} /> Map
        </Link>

        <button
          type="button"
          onClick={() => setWakeDesired((w) => !w)}
          aria-pressed={wake.active}
          className="ml-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold active:scale-95"
          style={
            wake.active
              ? { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)', borderColor: 'transparent' }
              : { borderColor: 'var(--border-strong)', color: 'var(--ink-muted)' }
          }
        >
          <Icon name="sun" size={15} />
          {!wake.supported ? 'Keep screen on' : wake.active ? 'Screen awake' : 'Wake lock off'}
        </button>

        <button
          type="button"
          onClick={() => (geo.status === 'on' || geo.status === 'asking' ? geo.stop() : geo.start())}
          aria-pressed={geo.status === 'on'}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold active:scale-95"
          style={
            geo.status === 'on'
              ? { background: 'var(--glacier-blue)', color: '#fff', borderColor: 'transparent' }
              : geo.status === 'denied'
                ? { background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)', borderColor: 'transparent' }
                : { borderColor: 'var(--border-strong)', color: 'var(--ink-secondary)' }
          }
        >
          <Icon name="locate" size={15} />
          {geo.status === 'on'
            ? 'GPS on'
            : geo.status === 'asking'
              ? 'Locating…'
              : geo.status === 'denied'
                ? 'GPS denied'
                : 'Live GPS'}
        </button>
      </div>

      {/* Compact day selector */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SCHEDULE.map((d, idx) => {
          const active = idx === dayIdx;
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => {
                setDayIdx(idx);
                setSelectedStopId(null);
              }}
              aria-pressed={active}
              className="min-h-[44px] shrink-0 rounded-full border px-3.5 text-[12px] font-semibold transition-transform active:scale-95"
              style={
                active
                  ? { background: 'var(--glacier-blue)', borderColor: 'var(--glacier-blue)', color: '#fff' }
                  : { borderColor: 'var(--border-strong)', background: 'var(--bg-surface)', color: 'var(--ink-secondary)' }
              }
            >
              D{d.dayNumber} · {d.weekday}
              {d.drivingDay ? ' · 🚗' : ''}
            </button>
          );
        })}
      </div>

      {!stop || !nav || !meta ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
          <Icon name="car" size={28} className="mx-auto text-[var(--ink-muted)]" />
          <p className="mt-2 text-[16px] font-semibold">No pinned driving stops on Day {day.dayNumber}</p>
          <p className="mt-1 text-[13px] text-[var(--ink-muted)]">Choose another day above to open Drive Mode.</p>
        </div>
      ) : (
        <>
          {/* Main High-Contrast Destination Card */}
          <section
            aria-label="Current driving destination"
            className="rounded-[28px] border-2 bg-[var(--bg-surface)] p-5 shadow-sm"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-extrabold text-white"
                  style={{ background: meta.fg }}
                >
                  {stop.n}
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--glacier-blue)]">
                    Drive Mode · Day {day.dayNumber} · {leg.name}
                  </p>
                  <p className="text-[13px] font-semibold tabular-nums text-[var(--ink-secondary)]">
                    {stop.item.startTime}
                    {stop.item.endTime ? `–${stop.item.endTime}` : ''} {tzLabel}
                    {arrivingLeg ? ` · ${arrivingLeg.km} km (~${arrivingLeg.mins} min)` : ''}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--alpine-navy-soft)] px-2.5 py-1 text-[12px] font-bold tabular-nums text-[var(--ink-secondary)]">
                {stopIdx + 1}/{stops.length}
              </span>
            </div>

            <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
              {stop.item.title}
            </h1>
            <p className="mt-1.5 text-[20px] font-semibold leading-snug text-[var(--ink-secondary)]">
              {nav.nameLocal}
            </p>
            <p className="mt-1 text-[14px] leading-snug text-[var(--ink-muted)]">
              {nav.addressLocal}
            </p>

            {/* Live GPS distance & speed */}
            {distKm !== null && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-[15px] font-bold tabular-nums"
                  style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
                >
                  <Icon name="locate" size={16} />
                  {distKm < 1 ? `${Math.round(distKm * 1000)} m away` : `${distKm.toFixed(1)} km away`}
                </span>
                {speedKmh !== null && speedKmh > 2 && (
                  <span className="rounded-2xl bg-[var(--alpine-navy-soft)] px-3 py-2 text-[14px] font-semibold tabular-nums text-[var(--ink-secondary)]">
                    {speedKmh} km/h
                  </span>
                )}
              </div>
            )}

            {geo.status === 'denied' && (
              <p className="mt-3 rounded-2xl bg-[var(--cutoff-vermilion-soft)] px-3.5 py-2 text-[12px] font-medium text-[var(--cutoff-vermilion)]">
                Location access is blocked in Safari settings. Turn-by-turn still works in Google Maps below.
              </p>
            )}

            {/* Delica Car-Nav GPS Input Block (Phone-first for Hokkaido) */}
            <div className="mt-4 rounded-2xl bg-[var(--alpine-navy-soft)] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Delica Car-Nav Entry (Phone / MapCode)
              </p>

              {hasPhone ? (
                <div className="mt-2 space-y-2.5">
                  <p className="font-mono text-[30px] font-black leading-none tracking-tight tabular-nums text-[var(--ink-primary)]">
                    {nav.phone}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void copyField('phone', nav.phone!)}
                      className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] px-4 text-[14px] font-bold text-[var(--ink-primary)] shadow-xs active:scale-[0.98]"
                    >
                      <Icon name={copiedField === 'phone' ? 'check' : 'copy'} size={17} />
                      {copiedField === 'phone' ? 'Copied phone' : 'Copy phone'}
                    </button>
                    <a
                      href={`tel:${nav.phone!.replace(/[^+\d]/g, '')}`}
                      className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[14px] font-bold text-[var(--ink-primary)] active:scale-[0.98]"
                    >
                      <Icon name="phone" size={17} /> Call
                    </a>
                  </div>
                </div>
              ) : (
                <div className="mt-2 space-y-2">
                  <p className="text-[16px] font-bold leading-snug text-[var(--ink-primary)]">
                    {nav.addressLocal}
                  </p>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    No car-nav phone number saved for this stop — use Google Maps turn-by-turn or copy the local address.
                  </p>
                  <button
                    type="button"
                    onClick={() => void copyField('address', nav.addressLocal)}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--bg-surface)] px-4 text-[13px] font-bold text-[var(--ink-primary)] active:scale-[0.98]"
                  >
                    <Icon name={copiedField === 'address' ? 'check' : 'copy'} size={16} />
                    {copiedField === 'address' ? 'Address copied' : 'Copy local address'}
                  </button>
                </div>
              )}

              {hasMapCode && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Japan MapCode
                    </p>
                    <p className="font-mono text-[20px] font-extrabold tabular-nums text-[var(--ink-primary)]">
                      {nav.mapCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyField('mapcode', nav.mapCode!)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3.5 text-[13px] font-bold active:scale-95"
                  >
                    <Icon name={copiedField === 'mapcode' ? 'check' : 'copy'} size={15} />
                    {copiedField === 'mapcode' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>

            {/* Primary Turn-by-Turn CTA */}
            <a
              href={buildGoogleDirectionsUrl(nav)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl text-[16px] font-bold text-white shadow-sm active:opacity-90"
              style={{ background: 'var(--glacier-blue)' }}
            >
              <Icon name="directions" size={21} />
              Turn-by-Turn in Google Maps
            </a>
          </section>

          {/* Cutoff Buffer Ring Card */}
          {stop.item.cutoff && (
            <section
              aria-label="Time cutoff"
              className="flex items-center gap-4 rounded-3xl border-2 p-4"
              style={{
                borderColor:
                  cutoffInfo?.urgency === 'urgent' || cutoffInfo?.urgency === 'passed'
                    ? 'var(--cutoff-vermilion)'
                    : 'var(--onsen-amber)',
                background:
                  cutoffInfo?.urgency === 'urgent' || cutoffInfo?.urgency === 'passed'
                    ? 'var(--cutoff-vermilion-soft)'
                    : 'var(--onsen-amber-soft)',
              }}
            >
              {cutoffInfo && cutoffInfo.sameDay ? (
                <ProgressRing
                  completed={cutoffInfo.remaining}
                  total={cutoffInfo.windowMins}
                  size={68}
                  strokeWidth={6}
                  accentColor={
                    cutoffInfo.urgency === 'urgent' || cutoffInfo.urgency === 'passed'
                      ? 'var(--cutoff-vermilion)'
                      : 'var(--onsen-amber)'
                  }
                  label={`Cutoff buffer: ${cutoffInfo.diffMin <= 0 ? 'due now' : `${cutoffInfo.diffMin} minutes remaining`}`}
                  valueText={cutoffInfo.diffMin <= 0 ? 'NOW' : `${cutoffInfo.diffMin}m`}
                  sublabel="left"
                />
              ) : (
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ background: 'var(--cutoff-vermilion)' }}
                >
                  <Icon name="alert" size={22} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p
                  className="text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ color: 'var(--cutoff-vermilion)' }}
                >
                  {stop.item.cutoff.severity === 'hard' ? 'Hard Cutoff' : 'Cutoff'} · {stop.item.cutoff.time} {tzLabel}
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-[var(--ink-primary)]">
                  {stop.item.cutoff.label}
                </p>
                {stop.item.cutoff.anchorNote && (
                  <p className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">
                    {stop.item.cutoff.anchorNote}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Clearance, Parking & After-Dark Warnings */}
          {(stop.item.guardrail || nav.parkingNote || isAfterDarkArrival) && (
            <section aria-label="Driving warnings" className="space-y-2">
              {stop.item.guardrail && (
                <div
                  className="flex items-start gap-3 rounded-2xl border px-4 py-3"
                  style={{
                    borderColor: 'var(--cutoff-vermilion)',
                    background: 'var(--cutoff-vermilion-soft)',
                    color: 'var(--cutoff-vermilion)',
                  }}
                >
                  <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
                  <div className="text-[13px] leading-snug">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider">
                      {stop.item.guardrail.kind === 'clearance' ? 'Vehicle Clearance Alert' : 'Guardrail'}
                    </p>
                    <p className="mt-0.5 font-semibold text-[var(--ink-primary)]">
                      {stop.item.guardrail.text}
                    </p>
                  </div>
                </div>
              )}

              {nav.parkingNote && (
                <div
                  className="flex items-start gap-3 rounded-2xl px-4 py-3"
                  style={{ background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }}
                >
                  <Icon name="car" size={18} className="mt-0.5 shrink-0" />
                  <div className="text-[13px] leading-snug">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider">Parking &amp; Height</p>
                    <p className="mt-0.5 font-semibold text-[var(--ink-primary)]">{nav.parkingNote}</p>
                  </div>
                </div>
              )}

              {isAfterDarkArrival && daylight && (
                <div
                  className="flex items-start gap-3 rounded-2xl px-4 py-3"
                  style={{ background: 'var(--alpine-navy-soft)', color: 'var(--ink-primary)' }}
                >
                  <Icon name="sunset" size={18} className="mt-0.5 shrink-0 text-[var(--onsen-amber)]" />
                  <div className="text-[13px] leading-snug">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--onsen-amber)]">
                      After-Dark Drive
                    </p>
                    <p className="mt-0.5 text-[var(--ink-secondary)]">
                      Sunset is at {fmtMinutes(daylight.sunset)} {tzLabel} (dark by {fmtMinutes(daylight.dusk)}). Watch for black ice on Hokkaido roads.
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Nearest stop nudge if GPS shows another stop is closer */}
          {nearestStop && (
            <button
              type="button"
              onClick={() => setSelectedStopId(nearestStop.stop.id)}
              className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-left active:scale-[0.99]"
            >
              <span className="min-w-0 text-[13px]">
                <span className="font-semibold text-[var(--glacier-blue)]">Nearest stop: </span>
                <span className="font-medium">{nearestStop.stop.item.title}</span>
                <span className="ml-1 tabular-nums text-[var(--ink-muted)]">
                  ({(nearestStop.m / 1000).toFixed(1)} km)
                </span>
              </span>
              <Icon name="chevronRight" size={16} className="shrink-0 text-[var(--ink-muted)]" />
            </button>
          )}

          {/* Plan B quick hand-off */}
          {stop.item.planB && (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--onsen-amber)]">
                Plan B Backup
              </p>
              <p className="mt-0.5 text-[15px] font-semibold">{stop.item.planB.title}</p>
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">{stop.item.planB.note}</p>
              {stop.item.planB.nav && (
                <a
                  href={buildGoogleDirectionsUrl(stop.item.planB.nav)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 text-[13px] font-semibold active:scale-95"
                >
                  <Icon name="directions" size={15} /> Navigate to Plan B
                </a>
              )}
            </div>
          )}

          {/* Prev / Next Stop Controls (big one-handed buttons) */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={stopIdx <= 0}
              onClick={() => stopIdx > 0 && setSelectedStopId(stops[stopIdx - 1]!.id)}
              className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[15px] font-bold disabled:opacity-35 active:scale-[0.98]"
            >
              <Icon name="chevronLeft" size={18} /> Prev stop
            </button>
            <button
              type="button"
              disabled={stopIdx >= stops.length - 1}
              onClick={() => stopIdx < stops.length - 1 && setSelectedStopId(stops[stopIdx + 1]!.id)}
              className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl bg-[var(--alpine-navy)] px-4 text-[15px] font-bold text-[var(--snow-white)] disabled:opacity-35 active:scale-[0.98]"
            >
              Next stop <Icon name="chevronRight" size={18} />
            </button>
          </div>

          {/* All stops on this day */}
          <section aria-label="Stops on this day">
            <h2 className="mb-1.5 px-1 text-[12px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Day {day.dayNumber} stops
            </h2>
            <ol className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {stops.map((s) => {
                const active = s.id === stop.id;
                const sm = categoryMeta(s.item.category);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedStopId(s.id)}
                      aria-current={active ? 'true' : undefined}
                      className="flex min-h-[52px] w-full items-center gap-3 px-3.5 py-2.5 text-left"
                      style={active ? { background: 'var(--glacier-blue-soft)' } : undefined}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white"
                        style={{ background: sm.fg }}
                      >
                        {s.n}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[14px] font-medium">
                        {s.item.title}
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums text-[var(--ink-muted)]">
                        {s.item.startTime}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
