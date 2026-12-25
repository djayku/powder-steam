// 5-year Open-Meteo archive climatology for Mar 27 – Apr 5 at each leg → src/data/climatology.json
// Usage: node scripts/build-climatology.mjs
import { writeFileSync } from 'node:fs';

const PLACES = {
  furano: { lat: 43.3324, lng: 142.3621, tz: 'Asia/Tokyo' },
  sapporo: { lat: 43.0618, lng: 141.3545, tz: 'Asia/Tokyo' },
  taipei: { lat: 25.0478, lng: 121.5319, tz: 'Asia/Taipei' },
  taoyuan: { lat: 25.0155, lng: 121.2125, tz: 'Asia/Taipei' },
};
const YEARS = [2021, 2022, 2023, 2024, 2025];
const DAYS = ['03-27', '03-28', '03-29', '03-30', '03-31', '04-01', '04-02', '04-03', '04-04', '04-05'];
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const r1 = (n) => Math.round(n * 10) / 10;

const out = { generatedAt: new Date().toISOString(), years: YEARS, source: 'Open-Meteo Historical Weather API (ERA5)', places: {} };
for (const [id, p] of Object.entries(PLACES)) {
  const acc = Object.fromEntries(DAYS.map((d) => [d, { tmax: [], tmin: [], snow: [], gust: [], code: [] }]));
  for (const y of YEARS) {
    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${p.lat}&longitude=${p.lng}&start_date=${y}-03-27&end_date=${y}-04-05&daily=temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max&timezone=${encodeURIComponent(p.tz)}`;
    let json = null;
    for (let i = 0; i < 3 && !json; i++) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
        if (!res.ok) throw new Error(String(res.status));
        json = await res.json();
      } catch { await new Promise((r) => setTimeout(r, 2500)); }
    }
    if (!json) { console.warn('failed', id, y); continue; }
    json.daily.time.forEach((t, i) => {
      const a = acc[t.slice(5)];
      if (!a) return;
      a.tmax.push(json.daily.temperature_2m_max[i]);
      a.tmin.push(json.daily.temperature_2m_min[i]);
      a.snow.push(json.daily.snowfall_sum[i] ?? 0);
      a.gust.push(json.daily.wind_gusts_10m_max[i]);
    });
    await new Promise((r) => setTimeout(r, 1500));
  }
  out.places[id] = Object.fromEntries(
    DAYS.map((d) => {
      const a = acc[d];
      return [d, {
        tmax: r1(avg(a.tmax)), tmin: r1(avg(a.tmin)), snowCm: r1(avg(a.snow)),
        snowyPct: Math.round((a.snow.filter((s) => s >= 0.5).length / Math.max(1, a.snow.length)) * 100),
        gust: Math.round(avg(a.gust)),
      }];
    }),
  );
}
writeFileSync(new URL('../src/data/climatology.json', import.meta.url), JSON.stringify(out));
console.log('climatology ok', Object.keys(out.places).join(','));
