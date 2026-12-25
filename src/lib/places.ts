import type { LegId } from '@/types/trip';

export interface Place {
  lat: number;
  lng: number;
  tz: 'Asia/Tokyo' | 'Asia/Taipei';
  /** UTC offset in minutes (no DST in either zone). */
  offsetMin: number;
  /** JMA warning office code (Japan only). */
  jma?: string;
  label: string;
}

export const PLACES: Record<LegId, Place> = {
  taipei: { lat: 25.0478, lng: 121.5319, tz: 'Asia/Taipei', offsetMin: 480, label: 'Taipei' },
  furano: { lat: 43.3324, lng: 142.3621, tz: 'Asia/Tokyo', offsetMin: 540, jma: '012000', label: 'Furano' },
  sapporo: { lat: 43.0618, lng: 141.3545, tz: 'Asia/Tokyo', offsetMin: 540, jma: '016000', label: 'Sapporo' },
  taoyuan: { lat: 25.0155, lng: 121.2125, tz: 'Asia/Taipei', offsetMin: 480, label: 'Taoyuan' },
};
