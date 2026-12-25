'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCHEDULE } from '@/data/schedule';
import { TRIP } from '@/data/trip';
import { asset, LEG_PHOTO, categoryMeta } from '@/lib/photos';
import { Icon } from '@/components/ui/Icon';
import { CopyButton } from '@/components/ui/CopyButton';
import { DayContext } from '@/components/context/DayContext';
import { useTripClock } from '@/hooks/useTripClock';
import { useGeolocation } from '@/hooks/useGeolocation';
import { buildTimeline, positionAt } from '@/lib/timeline';
import { dayStops, type StopPin } from '@/lib/stops';
import { PLACES } from '@/lib/places';
import { distanceM } from '@/lib/geo';
import { skyPhase, skyTint, sunAltitude } from '@/lib/daylight';
import { getTimeZoneShortLabel } from '@/lib/time';
import { buildGoogleDirectionsUrl, buildGoogleMapsUrl, buildGoogleRouteUrl } from '@/lib/maps';
import { TimeScrubber } from './TimeScrubber';
import { RouteSchematic } from './RouteSchematic';

const AtlasMap = dynamic(() => import('./AtlasMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[var(--alpine-navy-soft)]" />,
});

const VERB: Record<string, string> = { drive: 'Driving', walk: 'Walking', flight: 'Flying', line: 'Travelling' };

function localMinutes(ms: number, legId: keyof typeof PLACES): number {
  const m = Math.floor(ms / 60000) + PLACES[legId].offsetMin;
  return ((m % 1440) + 1440) % 1440;
}

function localDate(ms: number): string {
  const jpDate = new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
  if (SCHEDULE.some((d) => d.date === jpDate && d.timezone === 'Asia/Tokyo')) return jpDate;
  return new Date(ms + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useDarkScheme(): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setDark(mq.matches);
    const on = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return dark;
}

export function MapView() {
  const clock = useTripClock(30000);
  const geo = useGeolocation();
  const dark = useDarkScheme();

  const [dayIdx, setDayIdx] = useState(0);
  const [t, setT] = useState(() => buildTimeline(SCHEDULE[0]!).startMin);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [planBId, setPlanBId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [follow, setFollow] = useState(false);
  const [liveSync, setLiveSync] = useState(false);
  const [tilesOk, setTilesOk] = useState(true);
  const [schematicOnly, setSchematicOnly] = useState(false);
  const [mapKey, setMapKey] = useState(0);
  const initialised = useRef(false);
  const mapBox = useRef<HTMLDivElement>(null);

  const day = SCHEDULE[dayIdx]!;
  const leg = TRIP.legs.find((l) => l.id === day.legId) ?? TRIP.legs[0]!;
  const tl = useMemo(() => buildTimeline(day), [day]);
  const stops = useMemo(() => dayStops(day), [day]);
  const position = useMemo(() => positionAt(tl, t), [tl, t]);

  const todayDate = clock.nowMs !== null ? localDate(clock.nowMs) : null;
  const isToday = todayDate === day.date;

  /* ----- pick deep-linked day/stop or today's day once ready ----- */
  useEffect(() => {
    if (initialised.current) return;
    const params = new URLSearchParams(window.location.search);
    const qDay = params.get('day');
    const qStop = params.get('stop');
    if (qStop) {
      const idx = SCHEDULE.findIndex((d) => d.items.some((i) => i.id === qStop && i.nav));
      if (idx >= 0) {
        const d = SCHEDULE[idx]!;
        const dtl = buildTimeline(d);
        const target = dayStops(d).find((s) => s.id === qStop);
        setDayIdx(idx);
        setSelectedId(qStop);
        setT(target ? Math.min(dtl.endMin, Math.max(dtl.startMin, target.startMin)) : dtl.startMin);
        setLiveSync(false);
        initialised.current = true;
        return;
      }
    }
    if (qDay !== null) {
      const n = Number(qDay);
      if (Number.isInteger(n) && n >= 0 && n < SCHEDULE.length) {
        const d = SCHEDULE[n]!;
        const dtl = buildTimeline(d);
        setDayIdx(n);
        setT(dtl.startMin);
        setLiveSync(false);
        initialised.current = true;
        return;
      }
    }
    if (!clock.ready || clock.nowMs === null) return;
    initialised.current = true;
    const date = localDate(clock.nowMs);
    const idx = SCHEDULE.findIndex((d) => d.date === date);
    if (idx >= 0) {
      setDayIdx(idx);
      const dtl = buildTimeline(SCHEDULE[idx]!);
      const mins = localMinutes(clock.nowMs, SCHEDULE[idx]!.legId);
      setT(Math.min(dtl.endMin, Math.max(dtl.startMin, mins)));
      setLiveSync(true);
    }
  }, [clock.ready, clock.nowMs]);

  /* ----- keep the marker on "now" while live sync is on ----- */
  useEffect(() => {
    if (!liveSync || !isToday || clock.nowMs === null) return;
    setT(Math.min(tl.endMin, Math.max(tl.startMin, localMinutes(clock.nowMs, day.legId))));
  }, [liveSync, isToday, clock.nowMs, tl, day.legId]);

  /* ----- flythrough ----- */
  useEffect(() => {
    if (!playing) return;
    const total = Math.max(1, tl.endMin - tl.startMin);
    const step = total / (15000 / 50); // whole day in ~15 s
    const id = window.setInterval(() => {
      setT((prev) => {
        const next = prev + step;
        if (next >= tl.endMin) {
          setPlaying(false);
          return tl.endMin;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [playing, tl]);

  const changeDay = useCallback((idx: number) => {
    const d = SCHEDULE[idx]!;
    const dtl = buildTimeline(d);
    setDayIdx(idx);
    setSelectedId(null);
    setPlanBId(null);
    setPlaying(false);
    setFollow(false);
    const nowMs = clock.nowMs;
    if (nowMs !== null && localDate(nowMs) === d.date) {
      setT(Math.min(dtl.endMin, Math.max(dtl.startMin, localMinutes(nowMs, d.legId))));
      setLiveSync(true);
    } else {
      setT(dtl.startMin);
      setLiveSync(false);
    }
  }, [clock.nowMs]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    setLiveSync(false);
    if (t >= tl.endMin - 1) setT(tl.startMin);
    setFollow(true);
    setPlaying(true);
  };

  const select = (id: string, fromList = false) => {
    setSelectedId(id);
    setPlaying(false);
    setFollow(false);
    const s = stops.find((x) => x.id === id);
    if (s && !s.side) {
      setT(Math.min(tl.endMin, Math.max(tl.startMin, s.startMin)));
      setLiveSync(false);
    }
    if (fromList) {
      mapBox.current?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  /* ----- derived UI state ----- */
  const titleOf = (itemId: string) => day.items.find((i) => i.id === itemId)?.title ?? '';
  let status: string;
  if (position.moving && position.legIndex !== null) {
    const w = tl.windows[position.legIndex]!;
    const dest = tl.nodes[position.legIndex + 1]!;
    status = `${VERB[position.mode ?? 'line']} to ${titleOf(dest.itemId)} · ${Math.max(1, Math.round(w.t1 - t))} min left`;
  } else {
    const node = tl.nodes[position.nodeIndex];
    status = !node ? 'No pinned stops' : t < node.startMin - 1 && position.nodeIndex === 0 ? `Starts with ${titleOf(node.itemId)}` : `At ${titleOf(node.itemId)}`;
  }

  const alt = sunAltitude(day.date, t, day.legId);
  const phase = skyPhase(alt);
  const tint = skyTint(alt);
  const skyLabel = phase === 'night' ? 'Night' : phase === 'blue' ? 'Blue hour' : phase === 'golden' ? 'Golden hour' : null;

  const selected: StopPin | undefined = stops.find((s) => s.id === selectedId);
  const routeUrl = stops.length > 0 ? buildGoogleRouteUrl(stops.filter((s) => !s.side).map((s) => s.item.nav!)) : '';
  const arrivingLeg = (id: string) => {
    const i = tl.nodes.findIndex((n) => n.itemId === id && n.kind !== 'flight-from');
    return i > 0 ? tl.legs[i - 1] : null;
  };
  const userPoint = geo.pos;
  const nowLocalMin = clock.nowMs !== null ? localMinutes(clock.nowMs, day.legId) : null;
  const isNow = liveSync && isToday;

  return (
    <div className="view-enter -mx-4 -mt-3">
      {/* ---------------- Map ---------------- */}
      <div ref={mapBox} className="relative h-[56dvh] max-h-[620px] min-h-[330px] scroll-mt-14 overflow-hidden bg-[var(--alpine-navy-soft)]">
        {tilesOk && !schematicOnly ? (
          <AtlasMap
            key={mapKey}
            stops={stops}
            timeline={tl}
            position={position}
            t={t}
            selectedId={selectedId}
            planBId={planBId}
            follow={follow}
            user={userPoint}
            dark={dark}
            tint={tint}
            fitKey={day.date}
            onSelect={(id) => select(id)}
            onUnavailable={() => setTilesOk(false)}
          />
        ) : (
          <>
            <RouteSchematic
              stops={stops}
              timeline={tl}
              position={position}
              selectedId={selectedId}
              onSelect={(id) => select(id)}
              reason={schematicOnly ? 'manual' : 'offline'}
            />
            {!schematicOnly && (
              <button
                type="button"
                onClick={() => {
                  setTilesOk(true);
                  setMapKey((k) => k + 1);
                }}
                className="absolute bottom-14 left-3 flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold text-white shadow-md active:scale-95"
                style={{ background: 'var(--glacier-blue)' }}
              >
                <Icon name="sync" size={14} /> Retry map
              </button>
            )}
          </>
        )}

        {/* Day pills */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 pt-2.5">
          <div className="pointer-events-auto flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SCHEDULE.map((d, idx) => {
              const active = idx === dayIdx;
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => changeDay(idx)}
                  aria-pressed={active}
                  aria-label={`Day ${d.dayNumber}, ${d.weekday} ${d.date.slice(8, 10)}`}
                  className="min-h-[44px] shrink-0 rounded-full px-3.5 text-[12px] font-semibold shadow-sm backdrop-blur-md transition-transform active:scale-95"
                  style={
                    active
                      ? { background: 'var(--glacier-blue)', color: '#fff' }
                      : { background: 'var(--bg-elevated)', color: 'var(--ink-secondary)' }
                  }
                >
                  {d.weekday} {d.date.slice(8, 10)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Floating controls */}
        <div className="absolute right-3 top-[64px] z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => (geo.status === 'on' || geo.status === 'asking' ? geo.stop() : geo.start())}
            aria-pressed={geo.status === 'on'}
            aria-label={geo.status === 'denied' ? 'Location permission denied' : 'Show my location'}
            className="flex h-11 w-11 items-center justify-center rounded-full shadow-md backdrop-blur-md active:scale-95"
            style={
              geo.status === 'on'
                ? { background: 'var(--glacier-blue)', color: '#fff' }
                : { background: 'var(--bg-elevated)', color: geo.status === 'denied' ? 'var(--cutoff-vermilion)' : 'var(--ink-secondary)' }
            }
          >
            <Icon name="locate" size={20} className={geo.status === 'asking' ? 'animate-pulse' : undefined} />
          </button>
          <button
            type="button"
            onClick={() => setFollow((f) => !f)}
            aria-pressed={follow}
            aria-label="Follow the traveller marker"
            className="flex h-11 w-11 items-center justify-center rounded-full shadow-md backdrop-blur-md active:scale-95"
            style={follow ? { background: 'var(--glacier-blue)', color: '#fff' } : { background: 'var(--bg-elevated)', color: 'var(--ink-secondary)' }}
          >
            <Icon name="route" size={20} />
          </button>
          <button
            type="button"
            onClick={() => {
              setSchematicOnly((s) => {
                if (s && !tilesOk) {
                  setTilesOk(true);
                  setMapKey((k) => k + 1);
                }
                return !s;
              });
            }}
            aria-pressed={schematicOnly || !tilesOk}
            aria-label={schematicOnly ? 'Switch to vector map tiles' : 'Switch to offline route diagram'}
            className="flex h-11 w-11 items-center justify-center rounded-full shadow-md backdrop-blur-md active:scale-95"
            style={
              schematicOnly
                ? { background: 'var(--glacier-blue)', color: '#fff' }
                : { background: 'var(--bg-elevated)', color: 'var(--ink-secondary)' }
            }
          >
            <Icon name="wifiOff" size={19} />
          </button>
        </div>

        {/* Geolocation status feedback */}
        {(geo.status === 'denied' || geo.status === 'unsupported' || geo.status === 'error') && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-14 left-3 right-16 z-10 w-fit max-w-[260px] rounded-2xl px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md"
            style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
          >
            {geo.status === 'denied'
              ? 'Location blocked in browser settings.'
              : geo.status === 'unsupported'
                ? 'Location not available on this device.'
                : 'Could not get GPS fix — tap Locate to retry.'}
          </div>
        )}
      </div>

      {/* ---------------- Sheet ---------------- */}
      <div
        className="relative -mt-6 space-y-3.5 rounded-t-[28px] px-4 pb-2 pt-2.5"
        style={{ background: 'var(--bg-canvas)', boxShadow: '0 -10px 28px rgba(0,0,0,0.10)' }}
      >
        <div className="mx-auto h-1 w-9 rounded-full bg-[var(--border-strong)]" aria-hidden="true" />

        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--glacier-blue)]">
            Day {day.dayNumber} · {day.weekday} {day.date.slice(5).replace('-', '/')} · {leg.name}
          </p>
          <h1 className="mt-0.5 text-[20px] font-semibold leading-tight tracking-[-0.01em]">{day.headline}</h1>
          <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
            {stops.length} pinned {stops.length === 1 ? 'stop' : 'stops'}
            {tl.totalKm > 0 ? ` · ${Math.round(tl.totalKm)} km routed` : ''}
          </p>
        </div>

        <TimeScrubber
          min={tl.startMin}
          max={tl.endMin}
          t={t}
          onChange={(v) => {
            setT(v);
            setPlaying(false);
            setLiveSync(false);
          }}
          playing={playing}
          onTogglePlay={togglePlay}
          stops={stops}
          status={status}
          tzLabel={getTimeZoneShortLabel(day.timezone)}
          live={isToday}
          isNow={isNow}
          onNow={() => {
            if (nowLocalMin === null) return;
            setT(Math.min(tl.endMin, Math.max(tl.startMin, nowLocalMin)));
            setLiveSync(true);
            setPlaying(false);
          }}
          skyLabel={skyLabel}
        />

        {/* Selected stop */}
        {selected ? (
          <section
            aria-label="Selected stop"
            className="rounded-3xl border bg-[var(--bg-surface)] p-4"
            style={{ borderColor: 'var(--glacier-blue)' }}
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
                style={{ background: categoryMeta(selected.item.category).fg }}
              >
                {selected.n}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold leading-snug">{selected.item.title}</p>
                <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                  {selected.item.startTime}
                  {selected.item.endTime ? `–${selected.item.endTime}` : ''} · {selected.item.nav!.nameLocal}
                </p>
                <p className="text-[12px] text-[var(--ink-muted)]">{selected.item.nav!.addressLocal}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setPlanBId(null);
                }}
                aria-label="Close stop details"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] active:bg-[var(--alpine-navy-soft)]"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {(selected.item.cutoff || selected.item.nav?.parkingNote) && (
              <div className="mt-2.5 space-y-1.5">
                {selected.item.cutoff && (
                  <p
                    className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-semibold"
                    style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
                  >
                    <Icon name="alert" size={13} /> {selected.item.cutoff.label} · {selected.item.cutoff.time}
                  </p>
                )}
                {selected.item.nav?.parkingNote && (
                  <p
                    className="flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-medium"
                    style={{ background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }}
                  >
                    <Icon name="car" size={13} className="mt-0.5 shrink-0" /> {selected.item.nav.parkingNote}
                  </p>
                )}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
              {arrivingLeg(selected.id) && (
                <span className="rounded-full bg-[var(--alpine-navy-soft)] px-2.5 py-1 tabular-nums">
                  {arrivingLeg(selected.id)!.km} km · ~{arrivingLeg(selected.id)!.mins} min from previous
                </span>
              )}
              {userPoint && (
                <span className="rounded-full bg-[var(--glacier-blue-soft)] px-2.5 py-1 font-medium tabular-nums text-[var(--glacier-blue)]">
                  {(distanceM([userPoint.lng, userPoint.lat], [selected.lng, selected.lat]) / 1000).toFixed(1)} km from you
                </span>
              )}
              {selected.item.nav?.phone && selected.item.nav.phone !== 'TBD' && (
                <CopyButton value={selected.item.nav.phone} label={selected.item.nav.phone} variant="mono" />
              )}
            </div>

            <div className="mt-3 flex gap-2">
              <a
                href={buildGoogleDirectionsUrl(selected.item.nav!)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-white active:opacity-90"
                style={{ background: 'var(--glacier-blue)' }}
              >
                <Icon name="directions" size={15} /> Google Maps
              </a>
              <Link
                href={`/drive?stop=${selected.id}`}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name="car" size={15} /> Drive mode
              </Link>
            </div>

            {selected.item.planB && (
              <div className="mt-3 rounded-2xl bg-[var(--alpine-navy-soft)] p-3">
                <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--onsen-amber)]">Plan B</p>
                <p className="mt-0.5 text-[13px] font-medium">{selected.item.planB.title}</p>
                <p className="text-[12px] text-[var(--ink-muted)]">{selected.item.planB.note}</p>
                {selected.planB && (
                  <button
                    type="button"
                    onClick={() => setPlanBId((cur) => (cur === selected.id ? null : selected.id))}
                    aria-pressed={planBId === selected.id}
                    className="mt-2 min-h-[44px] rounded-full border px-4 text-[12px] font-semibold active:scale-95"
                    style={
                      planBId === selected.id
                        ? { background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)', borderColor: 'transparent' }
                        : { borderColor: 'var(--border-strong)' }
                    }
                  >
                    {planBId === selected.id
                      ? `Showing · ${(distanceM([selected.lng, selected.lat], [selected.planB.lng, selected.planB.lat]) / 1000).toFixed(1)} km away`
                      : 'Show Plan B on map'}
                  </button>
                )}
              </div>
            )}
          </section>
        ) : (
          <p className="px-1 text-[12px] text-[var(--ink-muted)]">
            Drag the time slider to travel the day, or tap a pin for details.
          </p>
        )}

        <DayContext day={day} />

        {routeUrl && (
          <a
            href={routeUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white active:opacity-90"
            style={{ background: 'var(--glacier-blue)' }}
          >
            <Icon name="directions" size={17} />
            {stops.filter((s) => !s.side).length > 1
              ? `Turn-by-turn in Google Maps · ${stops.filter((s) => !s.side).length} stops`
              : 'Directions in Google Maps'}
          </a>
        )}

        {/* Stops — also the non-visual route summary */}
        <section aria-label="Stops for the day">
          <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Route summary
          </h2>
          {stops.length === 0 ? (
            <p className="rounded-3xl border border-[var(--border-subtle)] p-4 text-[13px] text-[var(--ink-muted)]">
              No pinned stops on this day.
            </p>
          ) : (
            <ol className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {stops.map((s) => {
                const meta = categoryMeta(s.item.category);
                const al = arrivingLeg(s.id);
                const active = s.id === selectedId;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => select(s.id, true)}
                      aria-current={active ? 'true' : undefined}
                      className="flex min-h-[56px] w-full items-center gap-3 px-3.5 py-2.5 text-left active:bg-[var(--alpine-navy-soft)]"
                      style={active ? { background: 'var(--glacier-blue-soft)' } : undefined}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
                        style={{ background: meta.fg, opacity: s.side ? 0.75 : 1 }}
                      >
                        {s.n}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">{s.item.title}</span>
                        <span className="block truncate text-[12px] text-[var(--ink-muted)]">
                          {s.side ? 'Nikki track · ' : ''}
                          {al ? `${al.km} km · ${al.mins} min ${al.mode === 'walk' ? 'walk' : al.mode === 'flight' ? 'flight' : 'drive'} · ` : ''}
                          {s.item.nav!.nameLocal}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12px] font-medium tabular-nums text-[var(--ink-muted)]">
                        {s.item.startTime}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Route overview */}
        <section>
          <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">The route</h2>
          <div className="space-y-2">
            {TRIP.legs.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  const idx = SCHEDULE.findIndex((d) => d.legId === l.id);
                  if (idx >= 0) {
                    changeDay(idx);
                    mapBox.current?.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
                  }
                }}
                className="flex w-full items-center gap-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-left active:scale-[0.99]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(LEG_PHOTO[l.id] ?? '/photos/furano.jpg')} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium leading-tight">
                    {l.name} <span className="text-[12px] font-normal text-[var(--ink-muted)]">{l.localName}</span>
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

        <p className="px-1 pb-2 text-[10px] leading-relaxed text-[var(--ink-muted)]">
          Map © OpenFreeMap · © OpenMapTiles · data © OpenStreetMap contributors. Routes precomputed with OSRM
          (OpenStreetMap). Turn-by-turn opens in Google Maps. Sunrise/sunset: SunCalc, computed on-device.
        </p>
      </div>
    </div>
  );
}
