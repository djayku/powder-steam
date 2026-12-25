'use client';

import { useEffect, useState } from 'react';
import type { LegId } from '@/types/trip';
import { PLACES } from '@/lib/places';
import { parseJmaWarnings, type DayWeather, type JmaWarning } from '@/lib/weather';

const PREFIX = 'ops2027:';
const FORECAST_TTL = 90 * 60 * 1000;
const JMA_TTL = 30 * 60 * 1000;

interface ForecastCache {
  updatedAt: number;
  days: Record<string, DayWeather>;
}

function readCache<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: unknown) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

const inflight = new Map<string, Promise<ForecastCache | null>>();

async function fetchForecast(legId: LegId): Promise<ForecastCache | null> {
  const p = PLACES[legId];
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lng}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max,precipitation_probability_max` +
    `&forecast_days=16&timezone=${encodeURIComponent(p.tz)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const j = (await res.json()) as {
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      snowfall_sum: number[];
      wind_gusts_10m_max: number[];
      precipitation_probability_max: (number | null)[];
    };
  };
  const days: Record<string, DayWeather> = {};
  j.daily.time.forEach((date, i) => {
    days[date] = {
      date,
      code: j.daily.weather_code[i] ?? 0,
      tmax: j.daily.temperature_2m_max[i] ?? 0,
      tmin: j.daily.temperature_2m_min[i] ?? 0,
      snowCm: j.daily.snowfall_sum[i] ?? 0,
      gust: j.daily.wind_gusts_10m_max[i] ?? 0,
      precipPct: j.daily.precipitation_probability_max[i] ?? null,
    };
  });
  return { updatedAt: Date.now(), days };
}

/** Open-Meteo 16-day forecast for a leg, cached in localStorage (works offline from cache). */
export function useForecast(legId: LegId, enabled: boolean): ForecastCache | null {
  const [data, setData] = useState<ForecastCache | null>(null);

  useEffect(() => {
    if (!enabled) {
      setData(null);
      return;
    }
    const key = `wx:${legId}`;
    const cached = readCache<ForecastCache>(key);
    if (cached) setData(cached);
    const stale = !cached || Date.now() - cached.updatedAt > FORECAST_TTL;
    if (!stale || !navigator.onLine) return;
    let alive = true;
    let p = inflight.get(legId);
    if (!p) {
      p = fetchForecast(legId).catch(() => null);
      inflight.set(legId, p);
      void p.finally(() => window.setTimeout(() => inflight.delete(legId), 5000));
    }
    void p.then((fresh) => {
      if (!alive || !fresh) return;
      writeCache(key, fresh);
      setData(fresh);
    });
    return () => {
      alive = false;
    };
  }, [legId, enabled]);

  return data;
}

export interface JmaState {
  warnings: JmaWarning[];
  reportedAt: string | null;
  updatedAt: number;
}

/** Official JMA advisories (Japan legs only). Best-effort: silent on failure. */
export function useJmaWarnings(legId: LegId, enabled: boolean): JmaState | null {
  const [state, setState] = useState<JmaState | null>(null);

  useEffect(() => {
    const office = PLACES[legId].jma;
    if (!enabled || !office) {
      setState(null);
      return;
    }
    const key = `jma:${office}`;
    const cached = readCache<JmaState>(key);
    if (cached) setState(cached);
    const stale = !cached || Date.now() - cached.updatedAt > JMA_TTL;
    if (!stale || !navigator.onLine) return;
    let alive = true;
    fetch(`https://www.jma.go.jp/bosai/warning/data/warning/${office}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!alive || !json) return;
        const parsed = parseJmaWarnings(json);
        const next: JmaState = { ...parsed, updatedAt: Date.now() };
        writeCache(key, next);
        setState(next);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [legId, enabled]);

  return state;
}
