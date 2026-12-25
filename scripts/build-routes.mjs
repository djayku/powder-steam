// Precompute road/walking polylines for every consecutive stop pair → src/data/routes.json
// Usage: node --experimental-strip-types scripts/build-routes.mjs
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { SCHEDULE } from '../src/data/schedule.ts';
import { buildDayNodes, legKey } from '../src/lib/nodes.ts';
import { distanceM, greatCircle, simplify } from '../src/lib/geo.ts';

const OUT = new URL('../src/data/routes.json', import.meta.url);
const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { legs: {} };
const legs = {};
const round = (n) => Math.round(n * 1e5) / 1e5;

async function route(host, a, b) {
  const url = `${host}/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      const r = json.routes?.[0];
      if (!r) throw new Error('no route');
      return { coords: r.geometry.coordinates, km: r.distance / 1000, mins: r.duration / 60 };
    } catch (e) {
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  return null;
}

let ok = 0, fallback = 0;
for (const day of SCHEDULE) {
  const nodes = buildDayNodes(day);
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i], b = nodes[i + 1];
    const key = legKey(a, b);
    const straight = distanceM([a.lng, a.lat], [b.lng, b.lat]);
    if (a.kind === 'flight-from' && b.kind === 'flight-to') {
      const arc = greatCircle([a.lng, a.lat], [b.lng, b.lat], 72).map(([x, y]) => [round(x), round(y)]);
      legs[key] = { mode: 'flight', km: Math.round(straight / 1000), mins: b.startMin - a.startMin, coords: arc };
      continue;
    }
    if (straight < 150) continue;
    const walk = day.timezone === 'Asia/Taipei' && straight < 2000;
    const host = walk
      ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'
      : 'https://router.project-osrm.org/route/v1/driving';
    let r = prev.legs?.[key]?.mode === (walk ? 'walk' : 'drive') ? null : await route(host, a, b);
    if (!r && prev.legs?.[key] && prev.legs[key].mode !== 'line') { legs[key] = prev.legs[key]; ok++; continue; }
    if (r) {
      const coords = simplify(r.coords, 0.00006).map(([x, y]) => [round(x), round(y)]);
      legs[key] = { mode: walk ? 'walk' : 'drive', km: Math.round(r.km * 10) / 10, mins: Math.round(r.mins), coords };
      ok++;
    } else {
      legs[key] = {
        mode: 'line', km: Math.round(straight / 100) / 10, mins: Math.round(straight / 1000 / 0.6),
        coords: [[round(a.lng), round(a.lat)], [round(b.lng), round(b.lat)]],
      };
      fallback++;
      console.warn('fallback straight line:', key);
    }
    await new Promise((r) => setTimeout(r, 400));
  }
}
writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), legs }));
console.log(`routes: ${Object.keys(legs).length} legs, ${ok} routed, ${fallback} fallback`);
