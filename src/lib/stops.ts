import type { ScheduleItem, TripDay } from '@/types/trip';
import { isSideItem, toMin } from './nodes';

export interface StopPin {
  id: string;
  n: number;
  item: ScheduleItem;
  lng: number;
  lat: number;
  startMin: number;
  side: boolean;
  planB: { title: string; note: string; lng: number; lat: number } | null;
}

/** All pinned stops of a day in time order (Nikki's parallel track flagged as `side`). */
export function dayStops(day: TripDay): StopPin[] {
  return [...day.items]
    .filter((i) => i.nav)
    .sort((a, b) => toMin(a.startTime) - toMin(b.startTime))
    .map((item, idx) => ({
      id: item.id,
      n: idx + 1,
      item,
      lng: item.nav!.lng,
      lat: item.nav!.lat,
      startMin: toMin(item.startTime),
      side: isSideItem(item.track),
      planB: item.planB?.nav
        ? { title: item.planB.title, note: item.planB.note, lng: item.planB.nav.lng, lat: item.planB.nav.lat }
        : null,
    }));
}
