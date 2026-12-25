import routesJson from '../data/routes.json';
import type { TripDay } from '@/types/trip';
import { alongLine, type LngLat } from './geo';
import { buildDayNodes, legKey, toMin, type DayNode } from './nodes';

export type LegMode = 'drive' | 'walk' | 'flight' | 'line';

export interface Leg {
  key: string;
  mode: LegMode;
  km: number;
  mins: number;
  coords: LngLat[];
}

const ROUTES = (routesJson as unknown as { legs: Record<string, Leg> }).legs;

export interface DayTimeline {
  nodes: DayNode[];
  /** legs[i] connects nodes[i] → nodes[i+1]; null when both are the same place. */
  legs: (Leg | null)[];
  /** Movement window (minutes) for each leg. */
  windows: { t0: number; t1: number }[];
  startMin: number;
  endMin: number;
  totalKm: number;
}

export function buildTimeline(day: TripDay): DayTimeline {
  const nodes = buildDayNodes(day);
  const legs: (Leg | null)[] = [];
  const windows: { t0: number; t1: number }[] = [];
  let totalKm = 0;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i]!;
    const b = nodes[i + 1]!;
    const stored = ROUTES[legKey(a, b)];
    const leg: Leg | null = stored ? { ...stored, key: legKey(a, b) } : null;
    legs.push(leg);
    if (leg) totalKm += leg.km;
    const arrive = b.startMin;
    if (!leg) {
      windows.push({ t0: arrive, t1: arrive });
    } else if (leg.mode === 'flight') {
      windows.push({ t0: a.startMin, t1: b.startMin });
    } else {
      const travel = Math.max(5, b.driveMins ?? leg.mins);
      const t0 = Math.max(a.startMin, arrive - travel);
      windows.push({ t0: Math.min(t0, arrive), t1: arrive });
    }
  }
  const starts = day.items.map((i) => toMin(i.startTime));
  const ends = day.items.map((i) => (i.endTime ? toMin(i.endTime) : toMin(i.startTime) + 30));
  const startMin = Math.max(0, Math.min(...starts, nodes[0]?.startMin ?? 24 * 60) - 30);
  const endMin = Math.min(24 * 60 - 1, Math.max(...ends, nodes[nodes.length - 1]?.endMin ?? 0) + 30);
  return { nodes, legs, windows, startMin, endMin, totalKm };
}

export interface TimelinePosition {
  point: LngLat;
  /** Vertices travelled so far (for the "progress" line). */
  traveled: LngLat[];
  moving: boolean;
  mode: LegMode | null;
  /** Index of the node we're at (or leaving). */
  nodeIndex: number;
  /** Index of the leg in progress, or null. */
  legIndex: number | null;
  /** Fraction (0..1) of the current leg. */
  progress: number;
}

export function positionAt(tl: DayTimeline, t: number): TimelinePosition {
  const first = tl.nodes[0];
  if (!first) {
    return { point: [0, 0], traveled: [], moving: false, mode: null, nodeIndex: 0, legIndex: null, progress: 0 };
  }
  const traveled: LngLat[] = [];
  for (let i = 0; i < tl.legs.length; i++) {
    const a = tl.nodes[i]!;
    const here: LngLat = [a.lng, a.lat];
    const w = tl.windows[i]!;
    const leg = tl.legs[i];
    if (t < w.t0) {
      return { point: here, traveled, moving: false, mode: null, nodeIndex: i, legIndex: null, progress: 0 };
    }
    if (leg && t < w.t1 && w.t1 > w.t0) {
      const f = (t - w.t0) / (w.t1 - w.t0);
      const { point, passed } = alongLine(leg.coords, f);
      return {
        point, traveled: [...traveled, ...passed], moving: true, mode: leg.mode,
        nodeIndex: i, legIndex: i, progress: f,
      };
    }
    if (leg) traveled.push(...leg.coords);
  }
  const last = tl.nodes[tl.nodes.length - 1]!;
  return {
    point: [last.lng, last.lat], traveled, moving: false, mode: null,
    nodeIndex: tl.nodes.length - 1, legIndex: null, progress: 1,
  };
}

/** Drive legs whose movement window ends after local sunset. */
export function afterDarkDrives(tl: DayTimeline, sunsetMin: number): { itemId: string; arrive: number }[] {
  const out: { itemId: string; arrive: number }[] = [];
  tl.legs.forEach((leg, i) => {
    if (!leg || leg.mode !== 'drive') return;
    const w = tl.windows[i]!;
    if (w.t1 > sunsetMin && w.t1 - w.t0 >= 10) out.push({ itemId: tl.nodes[i + 1]!.itemId, arrive: w.t1 });
  });
  return out;
}
