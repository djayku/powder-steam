export type TimeZoneId = 'Asia/Taipei' | 'Asia/Tokyo';
export type LegId = 'taipei' | 'furano' | 'sapporo' | 'taoyuan';
export type TrackId = 'all' | 'ski' | 'nikki';
export type KidId = 'kid-11' | 'kid-8' | 'kid-6';

export interface EmergencyContact {
  label: string;
  region: 'JP' | 'TW' | 'Airline';
  phone: string;
  note?: string;
}

export interface Traveler {
  id: string;
  name: string;
  role: 'adult' | 'kid';
  age?: number;
  kidId?: KidId;
}

export interface TripLeg {
  id: LegId;
  name: string;
  localName: string;
  startDate: string; // 'YYYY-MM-DD'
  endDate: string;   // 'YYYY-MM-DD'
  timezone: TimeZoneId;
  accent: 'glacier' | 'amber' | 'slate';
  nights: number;
  summary: string;
}

export interface Trip {
  title: string;
  subtitle: string;
  startDate: string; // '2027-03-27'
  endDate: string;   // '2027-04-05'
  nights: number;
  travelers: Traveler[];
  legs: TripLeg[];
  emergencyContacts: EmergencyContact[];
}

export interface NavTarget {
  queryEn: string;
  nameLocal: string;
  addressLocal: string;
  lat: number;
  lng: number;
  phone?: string;          // Primary input for Hokkaido car-nav GPS; 'TBD' if unverified
  mapCode?: string;        // Optional Japan MapCode; 'TBD' if unverified
  parkingNote?: string;    // e.g. '2.05m vertical garage (Delica 1,875mm OK, NO roof box)'
  driveMinsFromPrev?: number;
}

export type ScheduleCategory =
  | 'flight'
  | 'lodging'
  | 'drive'
  | 'ski'
  | 'onsen'
  | 'dining'
  | 'sight'
  | 'shop';

export interface ScheduleItem {
  id: string;
  startTime: string;       // 'HH:mm' local to day.timezone
  endTime?: string;
  title: string;
  subtitle?: string;
  category: ScheduleCategory;
  track: TrackId;
  parallelGroupId?: string; // Pairs split-track items side-by-side when filter='all'
  cutoff?: {
    time: string;
    label: string;
    severity: 'hard' | 'soft';
    anchorNote?: string;
  };
  guardrail?: {
    kind: 'closure' | 'clearance' | 'age' | 'booking';
    text: string;
  };
  planB?: {
    title: string;
    note: string;
    nav?: NavTarget;
  };
  nav?: NavTarget;
  bookingId?: string;
  costEstimate?: string;
  tentative?: boolean;
}

export interface TripDay {
  dayNumber: number;       // 1..10
  date: string;            // 'YYYY-MM-DD'
  weekday: string;         // 'Sat'
  legId: LegId;
  timezone: TimeZoneId;
  headline: string;
  drivingDay?: boolean;
  items: ScheduleItem[];
}

export interface Booking {
  id: string;
  kind: 'flight' | 'lodging' | 'car';
  title: string;
  localName?: string;
  provider: string;        // 'EVA Air' | 'Agoda' | 'Trip.com'
  refCode: string;
  status: 'confirmed' | 'to-cancel' | 'amend-needed';
  checkIn?: string;
  checkOut?: string;
  specs?: string[];
  nav?: NavTarget;
  notes?: string[];
}

export interface BlockerItem {
  id: string;
  group: 'critical' | 'prebook' | 'prep';
  title: string;
  dueDate?: string;        // 'YYYY-MM-DD'
  refCode?: string;
  costNote?: string;
  note?: string;
}

export interface PackingItem {
  id: string;
  category: 'documents' | 'snow-gear' | 'onsen-layers' | 'kids' | 'car-tech';
  label: string;
  quantity?: string;
  note?: string;
}

export interface ExplorerQuest {
  id: string;
  title: string;
  legId: LegId;
  emoji: string;
  prompt: string;
  points: number;
}

export interface RateableSpot {
  id: string;
  name: string;
  localName: string;
  kind: 'food' | 'onsen';
  legId: LegId;
  dayNumber: number;
}

export interface KidProfile {
  id: KidId;
  defaultName: string;
  age: 11 | 8 | 6;
  accent: 'glacier' | 'amber' | 'yellow';
}

export interface LocalUserState {
  version: 1;
  updatedAt: string;
  completedBlockerIds: string[];
  checkedPackingIds: string[];
  planBSwaps: Record<string, boolean>;
  kids: Record<
    KidId,
    {
      name: string;
      age: 11 | 8 | 6;
      unlockedQuestIds: string[];
      ratings: Record<string, { stars: number; tag?: string }>;
    }
  >;
}
