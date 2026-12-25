import climatologyJson from '../data/climatology.json';
import type { LegId } from '@/types/trip';
import type { IconName } from '@/components/ui/Icon';

export interface DayWeather {
  date: string;
  code: number;
  tmax: number;
  tmin: number;
  snowCm: number;
  gust: number;
  precipPct: number | null;
}

export interface Climate {
  tmax: number;
  tmin: number;
  snowCm: number;
  snowyPct: number;
  gust: number;
}

const CLIM = climatologyJson as unknown as {
  years: number[];
  places: Record<string, Record<string, Climate>>;
};

export const CLIMATE_YEARS = `${CLIM.years[0]}–${String(CLIM.years[CLIM.years.length - 1]).slice(2)}`;

export function climateFor(legId: LegId, date: string): Climate | null {
  return CLIM.places[legId]?.[date.slice(5)] ?? null;
}

export function wmoInfo(code: number): { label: string; icon: IconName } {
  if (code === 0) return { label: 'Clear', icon: 'sun' };
  if (code <= 2) return { label: 'Partly cloudy', icon: 'cloud' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'cloud' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'drop' };
  if (code >= 61 && code <= 67) return { label: 'Rain', icon: 'drop' };
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Showers', icon: 'drop' };
  if (code === 85 || code === 86) return { label: 'Snow showers', icon: 'snow' };
  if (code >= 95) return { label: 'Thunderstorm', icon: 'alert' };
  return { label: 'Mixed', icon: 'cloud' };
}

/** Open-Meteo only forecasts ~16 days ahead. */
export const FORECAST_HORIZON_DAYS = 16;

export function withinForecastWindow(date: string, nowMs: number): boolean {
  const target = Date.parse(`${date}T12:00:00Z`);
  const diffDays = (target - nowMs) / 86400000;
  return diffDays > -1 && diffDays < FORECAST_HORIZON_DAYS - 0.5;
}

/* ---------------- JMA warnings (best-effort) ---------------- */

export interface JmaWarning {
  code: string;
  label: string;
  severity: 'advisory' | 'warning' | 'special';
}

const JMA_CODES: Record<string, JmaWarning> = {
  '32': { code: '32', label: 'Blizzard emergency warning', severity: 'special' },
  '36': { code: '36', label: 'Heavy snow emergency warning', severity: 'special' },
  '02': { code: '02', label: 'Blizzard warning', severity: 'warning' },
  '06': { code: '06', label: 'Heavy snow warning', severity: 'warning' },
  '05': { code: '05', label: 'Storm warning', severity: 'warning' },
  '12': { code: '12', label: 'Heavy snow advisory', severity: 'advisory' },
  '13': { code: '13', label: 'Snow & wind advisory', severity: 'advisory' },
  '15': { code: '15', label: 'Strong wind advisory', severity: 'advisory' },
  '20': { code: '20', label: 'Dense fog advisory', severity: 'advisory' },
  '22': { code: '22', label: 'Avalanche advisory', severity: 'advisory' },
  '23': { code: '23', label: 'Low temperature advisory', severity: 'advisory' },
  '26': { code: '26', label: 'Wet snow advisory', severity: 'advisory' },
  '25': { code: '25', label: 'Icing advisory', severity: 'advisory' },
};

/** Parses the JMA /bosai/warning/data/warning/{office}.json payload. */
export function parseJmaWarnings(json: unknown): { warnings: JmaWarning[]; reportedAt: string | null } {
  const root = json as {
    reportDatetime?: string;
    areaTypes?: { areas?: { warnings?: { code?: string; status?: string }[] }[] }[];
  };
  const found = new Map<string, JmaWarning>();
  for (const type of root.areaTypes ?? []) {
    for (const area of type.areas ?? []) {
      for (const w of area.warnings ?? []) {
        if (!w.code || !w.status || w.status.includes('解除') || w.status.includes('なし')) continue;
        const known = JMA_CODES[w.code];
        if (known) found.set(w.code, known);
      }
    }
  }
  const order = { special: 0, warning: 1, advisory: 2 } as const;
  return {
    warnings: [...found.values()].sort((a, b) => order[a.severity] - order[b.severity]),
    reportedAt: root.reportDatetime ?? null,
  };
}
