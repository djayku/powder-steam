'use client';

import { useMemo } from 'react';
import type { TripDay } from '@/types/trip';
import { Icon } from '@/components/ui/Icon';
import { useTripClock } from '@/hooks/useTripClock';
import { useForecast, useJmaWarnings } from '@/hooks/useWeather';
import { daylightFor, fmtMinutes } from '@/lib/daylight';
import { buildTimeline, afterDarkDrives } from '@/lib/timeline';
import { CLIMATE_YEARS, climateFor, withinForecastWindow, wmoInfo } from '@/lib/weather';
import { PLACES } from '@/lib/places';

function deg(n: number): string {
  return `${Math.round(n)}°`;
}

function clockLabel(ts: number, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(ts));
}

/** Weather (forecast or climatology), daylight, JMA advisories and after-dark drive warnings for one day. */
export function DayContext({ day }: { day: TripDay }) {
  const { realMs } = useTripClock(60000);
  const place = PLACES[day.legId];
  const inWindow = realMs !== null && withinForecastWindow(day.date, realMs);
  const forecast = useForecast(day.legId, inWindow);
  const jmaEnabled = realMs !== null && Math.abs(Date.parse(`${day.date}T12:00:00Z`) - realMs) < 2 * 86400000;
  const jma = useJmaWarnings(day.legId, jmaEnabled);

  const light = useMemo(() => daylightFor(day.date, day.legId), [day.date, day.legId]);
  const dark = useMemo(() => (light ? afterDarkDrives(buildTimeline(day), light.sunset) : []), [day, light]);

  const wx = forecast?.days[day.date] ?? null;
  const clim = climateFor(day.legId, day.date);
  const info = wx ? wmoInfo(wx.code) : null;
  const powder = wx ? wx.snowCm >= 10 : false;
  const snowTone = wx ? wx.snowCm >= 1 : (clim?.snowCm ?? 0) >= 0.5;

  return (
    <div className="space-y-2" aria-label="Weather and daylight">
      {(wx || clim) && (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
          >
            <Icon name={info ? info.icon : snowTone ? 'snow' : 'cloud'} size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold tabular-nums leading-tight">
              {wx ? `${deg(wx.tmax)} / ${deg(wx.tmin)}` : `${deg(clim!.tmax)} / ${deg(clim!.tmin)}`}
              <span className="ml-1.5 text-[12px] font-normal text-[var(--ink-muted)]">
                {info ? info.label : `typical for ${place.label}`}
              </span>
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12px] text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1">
                <Icon name="snow" size={12} />
                {wx
                  ? `${wx.snowCm.toFixed(wx.snowCm < 10 ? 1 : 0)} cm`
                  : `${clim!.snowyPct}% snowy · ~${clim!.snowCm} cm`}
              </span>
              <span className="inline-flex items-center gap-1">
                <Icon name="wind" size={12} />
                {Math.round(wx ? wx.gust : clim!.gust)} km/h
              </span>
              {wx?.precipPct != null && (
                <span className="inline-flex items-center gap-1">
                  <Icon name="drop" size={12} />
                  {wx.precipPct}%
                </span>
              )}
            </p>
            <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
              {wx && forecast
                ? `Forecast · updated ${clockLabel(forecast.updatedAt, place.tz)} · Open-Meteo`
                : `${CLIMATE_YEARS} average for this date · live forecast opens ~16 days out`}
            </p>
          </div>
          {powder && (
            <span
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
              style={{ background: 'var(--glacier-blue)', color: '#fff' }}
            >
              Powder
            </span>
          )}
        </div>
      )}

      {light && (
        <div className="flex flex-wrap gap-1.5 text-[12px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alpine-navy-soft)] px-3 py-1.5 tabular-nums">
            <Icon name="sun" size={13} className="text-[var(--onsen-amber)]" />
            Rise {fmtMinutes(light.sunrise)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alpine-navy-soft)] px-3 py-1.5 tabular-nums">
            <Icon name="sunset" size={13} className="text-[var(--onsen-amber)]" />
            Set {fmtMinutes(light.sunset)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alpine-navy-soft)] px-3 py-1.5 tabular-nums">
            Dark by {fmtMinutes(light.dusk)}
          </span>
        </div>
      )}

      {dark.length > 0 && light && (
        <div
          className="flex items-start gap-2 rounded-2xl px-3 py-2 text-[12px] font-medium"
          style={{ background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }}
        >
          <Icon name="alert" size={15} className="mt-0.5 shrink-0" />
          <span>
            Driving after sunset ({fmtMinutes(light.sunset)}) — arrival{' '}
            {dark.map((d) => fmtMinutes(d.arrive)).join(', ')}. Allow extra time on snowy roads.
          </span>
        </div>
      )}

      {jma && jma.warnings.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {jma.warnings.map((w) => (
            <span
              key={w.code}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={
                w.severity === 'advisory'
                  ? { background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }
                  : { background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }
              }
            >
              <Icon name="alert" size={12} /> JMA · {w.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
