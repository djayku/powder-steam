import { getPosition, getTimes } from 'suncalc';
import type { LegId } from '@/types/trip';
import { PLACES } from './places';

export interface Daylight {
  sunrise: number;
  sunset: number;
  dawn: number;
  dusk: number;
}

/** Local minutes-of-day for a UTC instant in a fixed-offset zone. */
function localMinutes(d: Date | null, offsetMin: number): number | null {
  if (!d || Number.isNaN(d.getTime())) return null;
  const m = Math.round(d.getTime() / 60000) + offsetMin;
  return ((m % 1440) + 1440) % 1440;
}

/** Sunrise/sunset/civil twilight for a trip date at a leg's location (offline, pure math). */
export function daylightFor(date: string, legId: LegId): Daylight | null {
  const p = PLACES[legId];
  const t = getTimes(new Date(`${date}T12:00:00Z`), p.lat, p.lng, 0, p.offsetMin);
  const sunrise = localMinutes(t.sunrise, p.offsetMin);
  const sunset = localMinutes(t.sunset, p.offsetMin);
  const dawn = localMinutes(t.dawn, p.offsetMin);
  const dusk = localMinutes(t.dusk, p.offsetMin);
  if (sunrise == null || sunset == null || dawn == null || dusk == null) return null;
  return { sunrise, sunset, dawn, dusk };
}

export function fmtMinutes(mins: number): string {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Sun altitude (degrees) at a local minute of a trip date. */
export function sunAltitude(date: string, minute: number, legId: LegId): number {
  const p = PLACES[legId];
  const epoch = Date.parse(`${date}T00:00:00Z`) + (minute - p.offsetMin) * 60000;
  return (getPosition(new Date(epoch), p.lat, p.lng).altitude * 180) / Math.PI;
}

export type SkyPhase = 'night' | 'blue' | 'golden' | 'day';

export function skyPhase(altitudeDeg: number): SkyPhase {
  if (altitudeDeg < -6) return 'night';
  if (altitudeDeg < 0) return 'blue';
  if (altitudeDeg < 8) return 'golden';
  return 'day';
}

/** Overlay colour for the map: smooth between day → golden → blue hour → night. */
export function skyTint(altitudeDeg: number): { color: string; opacity: number } {
  if (altitudeDeg >= 10) return { color: '255,255,255', opacity: 0 };
  if (altitudeDeg >= 0) {
    const f = 1 - altitudeDeg / 10;
    return { color: '255,160,60', opacity: 0.16 * f };
  }
  if (altitudeDeg >= -6) {
    const f = -altitudeDeg / 6;
    return { color: `${Math.round(255 - 215 * f)},${Math.round(160 - 90 * f)},${Math.round(60 + 80 * f)}`, opacity: 0.16 + 0.12 * f };
  }
  const f = Math.min(1, (-altitudeDeg - 6) / 8);
  return { color: '12,24,62', opacity: 0.28 + 0.14 * f };
}
