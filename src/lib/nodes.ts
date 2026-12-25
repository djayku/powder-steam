import type { ScheduleCategory, TripDay } from '../types/trip';
import { FLIGHT_ARCS } from '../data/flights.ts';

/** Pure (no JSON import) so the route build script can reuse it under plain Node. */
export interface DayNode {
  key: string;
  itemId: string;
  kind: 'stop' | 'flight-from' | 'flight-to';
  lng: number;
  lat: number;
  startMin: number;
  endMin: number;
  category: ScheduleCategory;
  /** Reported driveMinsFromPrev for arriving at this node, if the schedule gives one. */
  driveMins?: number;
}

export function toMin(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Items that are not on the family's main line (Nikki's parallel track). */
export function isSideItem(track: string): boolean {
  return track === 'nikki';
}

/** Ordered route backbone for one day: stops + flight endpoints. */
export function buildDayNodes(day: TripDay): DayNode[] {
  const items = [...day.items].sort((a, b) => toMin(a.startTime) - toMin(b.startTime));
  const nodes: DayNode[] = [];
  const seenStart = new Set<string>();
  for (const item of items) {
    if (isSideItem(item.track)) continue;
    const arc = FLIGHT_ARCS[item.id];
    const startMin = toMin(item.startTime);
    const endMin = item.endTime ? toMin(item.endTime) : startMin + 60;
    if (arc) {
      nodes.push({
        key: `${item.id}:from`, itemId: item.id, kind: 'flight-from',
        lng: arc.from[0], lat: arc.from[1], startMin, endMin: startMin, category: 'flight',
      });
      nodes.push({
        key: `${item.id}:to`, itemId: item.id, kind: 'flight-to',
        lng: arc.to[0], lat: arc.to[1], startMin: endMin, endMin, category: 'flight',
      });
      continue;
    }
    if (!item.nav) continue;
    const dedupe = `${item.startTime}`;
    if (seenStart.has(dedupe)) continue;
    seenStart.add(dedupe);
    nodes.push({
      key: item.id, itemId: item.id, kind: 'stop',
      lng: item.nav.lng, lat: item.nav.lat, startMin, endMin,
      category: item.category, driveMins: item.nav.driveMinsFromPrev,
    });
  }
  return nodes;
}

export function legKey(a: DayNode, b: DayNode): string {
  return `${a.key}>${b.key}`;
}
