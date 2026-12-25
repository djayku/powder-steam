'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, type GeoJSONSource } from 'maplibre-gl';
import type { DayTimeline, TimelinePosition } from '@/lib/timeline';
import type { StopPin } from '@/lib/stops';
import type { UserPosition } from '@/hooks/useGeolocation';
import { boundsOf, type LngLat } from '@/lib/geo';
import { categoryMeta } from '@/lib/photos';

export const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export interface AtlasMapProps {
  stops: StopPin[];
  timeline: DayTimeline;
  position: TimelinePosition;
  t: number;
  selectedId: string | null;
  planBId: string | null;
  follow: boolean;
  user: UserPosition | null;
  dark: boolean;
  tint: { color: string; opacity: number };
  fitKey: string;
  onSelect: (id: string) => void;
  onUnavailable: () => void;
}

const EMPTY: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };

const MOVER_SVG: Record<string, string> = {
  drive:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l1.5-5 2-4.5h9L19 11l1 5v3h-3v-2H7v2H4z"/></svg>',
  flight:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 13.5 3 11l1.5-1.5 6.5 1 4.5-4.5a1.8 1.8 0 0 1 2.5 2.5L13.5 13l1 6.5L13 21l-2.5-7.5z"/></svg>',
  walk: '<span class="ps-mover-dot"></span>',
  idle: '<span class="ps-mover-dot"></span>',
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function AtlasMap(props: AtlasMapProps) {
  const { stops, timeline, position, t, selectedId, planBId, follow, user, dark, tint, fitKey } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const loadedRef = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const pinsRef = useRef<Map<string, { marker: Marker; el: HTMLButtonElement }>>(new Map());
  const moverRef = useRef<{ marker: Marker; el: HTMLDivElement; mode: string } | null>(null);
  const userRef = useRef<Marker | null>(null);
  const planBMarkerRef = useRef<Marker | null>(null);
  const tintRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  /* ---------- create the map once ---------- */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = prefersReducedMotion();
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container,
        style: STYLE_URL,
        center: [142.36, 43.33],
        zoom: 9,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        fadeDuration: reduced ? 0 : 250,
      });
    } catch {
      propsRef.current.onUnavailable();
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();

    // Time-of-day tint sits just above the canvas, below the pins.
    const overlay = document.createElement('div');
    overlay.className = 'ps-map-tint';
    map.getCanvasContainer().insertBefore(overlay, map.getCanvas().nextSibling);
    tintRef.current = overlay;

    let failTimer = window.setTimeout(() => {
      if (!loadedRef.current) propsRef.current.onUnavailable();
    }, 10000);
    let errTimer: number | undefined;

    map.on('error', () => {
      if (loadedRef.current || errTimer) return;
      errTimer = window.setTimeout(() => {
        if (!loadedRef.current && !map.isStyleLoaded()) propsRef.current.onUnavailable();
      }, 1200);
    });

    map.on('load', () => {
      loadedRef.current = true;
      setLoaded(true);
      window.clearTimeout(failTimer);
      const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
      map.addSource('legs', { type: 'geojson', data: EMPTY });
      map.addSource('traveled', { type: 'geojson', data: EMPTY });
      map.addSource('planb', { type: 'geojson', data: EMPTY });
      const legDash = ['match', ['get', 'mode'], 'flight', ['literal', [1.4, 2.2]], 'walk', ['literal', [0.4, 1.8]], ['literal', [1, 0]]] as never;
      map.addLayer(
        { id: 'legs-casing', type: 'line', source: 'legs', layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 7, 'line-opacity': 0.85 } },
        firstSymbol,
      );
      map.addLayer(
        { id: 'legs-line', type: 'line', source: 'legs', layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#7b93b8', 'line-width': 3.5, 'line-opacity': 0.9, 'line-dasharray': legDash } },
        firstSymbol,
      );
      map.addLayer(
        { id: 'traveled-casing', type: 'line', source: 'traveled', layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 9 } },
        firstSymbol,
      );
      map.addLayer(
        { id: 'traveled-line', type: 'line', source: 'traveled', layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#1a73e8', 'line-width': 5.5 } },
        firstSymbol,
      );
      map.addLayer(
        { id: 'planb-line', type: 'line', source: 'planb', layout: { 'line-cap': 'round' },
          paint: { 'line-color': '#ea8600', 'line-width': 3, 'line-dasharray': [1.2, 1.6] } },
      );
      syncData();
      fit();
    });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(container);

    return () => {
      window.clearTimeout(failTimer);
      window.clearTimeout(errTimer);
      ro.disconnect();
      pinsRef.current.forEach((p) => p.marker.remove());
      pinsRef.current.clear();
      moverRef.current?.marker.remove();
      moverRef.current = null;
      userRef.current?.remove();
      userRef.current = null;
      planBMarkerRef.current?.remove();
      planBMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- helpers using latest props ---------- */
  function syncData() {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;
    const p = propsRef.current;
    const legs = map.getSource('legs') as GeoJSONSource | undefined;
    const traveled = map.getSource('traveled') as GeoJSONSource | undefined;
    const planb = map.getSource('planb') as GeoJSONSource | undefined;
    legs?.setData({
      type: 'FeatureCollection',
      features: p.timeline.legs.flatMap((leg) =>
        leg ? [{ type: 'Feature' as const, properties: { mode: leg.mode }, geometry: { type: 'LineString' as const, coordinates: leg.coords } }] : [],
      ),
    });
    const tr = p.position.traveled;
    traveled?.setData(
      tr.length >= 2
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [...tr, p.position.point] } }] }
        : EMPTY,
    );
    const b = p.stops.find((s) => s.id === p.planBId)?.planB;
    const from = p.stops.find((s) => s.id === p.planBId);
    planb?.setData(
      b && from
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[from.lng, from.lat], [b.lng, b.lat]] } }] }
        : EMPTY,
    );
  }

  function fit() {
    const map = mapRef.current;
    if (!map) return;
    const p = propsRef.current;
    const pts: LngLat[] = p.stops.map((s) => [s.lng, s.lat]);
    p.timeline.legs.forEach((l) => l?.coords.forEach((c) => pts.push(c)));
    const b = boundsOf(pts);
    if (!b) return;
    const reduced = prefersReducedMotion();
    const small = Math.abs(b[1][0] - b[0][0]) < 0.004 && Math.abs(b[1][1] - b[0][1]) < 0.004;
    if (small) {
      map.easeTo({ center: b[0], zoom: 14, duration: reduced ? 0 : 700 });
      return;
    }
    map.fitBounds(b, { padding: { top: 70, bottom: 36, left: 36, right: 36 }, maxZoom: 14.5, duration: reduced ? 0 : 900 });
  }

  /* ---------- pins ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    pinsRef.current.forEach((p) => p.marker.remove());
    pinsRef.current.clear();
    for (const s of stops) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `ps-pin${s.side ? ' ps-pin-side' : ''}`;
      el.style.setProperty('--pin', categoryMeta(s.item.category).fg);
      el.setAttribute('aria-label', `${s.n}. ${s.item.title}, ${s.item.startTime}${s.side ? ' (Nikki track)' : ''}`);
      const num = document.createElement('span');
      num.className = 'ps-pin-n';
      num.textContent = String(s.n);
      const label = document.createElement('span');
      label.className = 'ps-pin-label';
      label.textContent = s.item.title.length > 30 ? `${s.item.title.slice(0, 29)}…` : s.item.title;
      el.append(num, label);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        propsRef.current.onSelect(s.id);
      });
      const marker = new Marker({ element: el }).setLngLat([s.lng, s.lat]).addTo(map);
      pinsRef.current.set(s.id, { marker, el });
    }
    syncData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stops]);

  /* pin states (selected / passed) */
  useEffect(() => {
    for (const s of stops) {
      const entry = pinsRef.current.get(s.id);
      if (!entry) continue;
      entry.el.classList.toggle('ps-pin-sel', s.id === selectedId);
      entry.el.classList.toggle('ps-pin-passed', s.startMin <= t && s.id !== selectedId);
      entry.el.style.zIndex = s.id === selectedId ? '5' : s.side ? '1' : '2';
      entry.el.setAttribute('aria-pressed', String(s.id === selectedId));
    }
  }, [stops, selectedId, t]);

  /* ---------- route + traveled line + mover ---------- */
  useEffect(() => {
    syncData();
    const map = mapRef.current;
    if (!map) return;
    const mode = position.moving && position.mode ? position.mode : 'idle';
    if (!moverRef.current) {
      const el = document.createElement('div');
      el.className = 'ps-mover';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = MOVER_SVG[mode] ?? MOVER_SVG.idle!;
      const marker = new Marker({ element: el }).setLngLat(position.point).addTo(map);
      moverRef.current = { marker, el, mode };
      el.style.zIndex = '4';
    } else {
      const m = moverRef.current;
      m.marker.setLngLat(position.point);
      if (m.mode !== mode) {
        m.el.innerHTML = MOVER_SVG[mode] ?? MOVER_SVG.idle!;
        m.mode = mode;
      }
      m.el.classList.toggle('ps-mover-moving', position.moving);
    }
    if (follow) map.setCenter(position.point);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, timeline, planBId, follow]);

  /* ---------- follow toggle: zoom in a touch ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !follow) return;
    map.easeTo({ center: propsRef.current.position.point, zoom: Math.max(map.getZoom(), 11.5), duration: prefersReducedMotion() ? 0 : 600 });
  }, [follow]);

  /* ---------- selection → camera ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const s = stops.find((x) => x.id === selectedId);
    if (!s) return;
    map.easeTo({ center: [s.lng, s.lat], zoom: Math.max(map.getZoom(), 12.5), duration: prefersReducedMotion() ? 0 : 650 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  /* ---------- day change → fit ---------- */
  useEffect(() => {
    if (loadedRef.current) fit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  /* ---------- Plan B ghost pin ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    planBMarkerRef.current?.remove();
    planBMarkerRef.current = null;
    const s = stops.find((x) => x.id === planBId);
    if (s?.planB) {
      const el = document.createElement('div');
      el.className = 'ps-pin ps-pin-b';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', `Plan B: ${s.planB.title}`);
      const num = document.createElement('span');
      num.className = 'ps-pin-n';
      num.textContent = 'B';
      el.append(num);
      planBMarkerRef.current = new Marker({ element: el }).setLngLat([s.planB.lng, s.planB.lat]).addTo(map);
      const b = boundsOf([[s.lng, s.lat], [s.planB.lng, s.planB.lat]]);
      if (b) map.fitBounds(b, { padding: 90, maxZoom: 14, duration: prefersReducedMotion() ? 0 : 600 });
    }
    syncData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planBId, stops]);

  /* ---------- "you are here" ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!user) {
      userRef.current?.remove();
      userRef.current = null;
      return;
    }
    if (!userRef.current) {
      const el = document.createElement('div');
      el.className = 'ps-user';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', 'Your location');
      userRef.current = new Marker({ element: el }).setLngLat([user.lng, user.lat]).addTo(map);
    } else {
      userRef.current.setLngLat([user.lng, user.lat]);
    }
  }, [user]);

  /* ---------- tint ---------- */
  useEffect(() => {
    const el = tintRef.current;
    if (el) el.style.background = `rgba(${tint.color},${tint.opacity})`;
  }, [tint]);

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className={`ps-map h-full w-full ${dark ? 'ps-map-dark' : ''}`}
        role="application"
        aria-label="Trip map. A list of the same stops follows below the map."
      />
      {!loaded && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute bottom-10 left-3 z-10 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md"
          style={{ background: 'var(--bg-elevated)', color: 'var(--ink-secondary)' }}
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--glacier-blue)]" aria-hidden="true" />
          Loading map…
        </div>
      )}
    </div>
  );
}
