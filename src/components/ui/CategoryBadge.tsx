import type { ReactNode } from 'react';
import type { ScheduleCategory } from '@/types/trip';
import { Badge, type BadgeTone } from './Badge';

export type ExtendedCategory = ScheduleCategory | 'buffer';

interface CategoryMeta {
  label: string;
  tone: BadgeTone;
  dotColor: string;
  icon: ReactNode;
}

const CATEGORY_META: Record<ExtendedCategory, CategoryMeta> = {
  flight: {
    label: 'Flight',
    tone: 'indigo',
    dotColor: 'bg-indigo-500',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
      </svg>
    ),
  },
  drive: {
    label: 'Drive',
    tone: 'slate',
    dotColor: 'bg-slate-500',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    ),
  },
  lodging: {
    label: 'Lodge',
    tone: 'emerald',
    dotColor: 'bg-emerald-500',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
        <path d="M9 20v-6h6v6" />
      </svg>
    ),
  },
  ski: {
    label: 'Ski',
    tone: 'glacier',
    dotColor: 'bg-[var(--glacier-blue)]',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20" />
        <path d="m17 7-5 5-5-5" />
        <path d="m17 17-5-5-5 5" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  onsen: {
    label: 'Onsen',
    tone: 'amber',
    dotColor: 'bg-[var(--onsen-amber)]',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 3c0 2-2 3-2 5s2 3 2 5" />
        <path d="M12 2c0 2-2 3-2 5s2 3 2 5" />
        <path d="M16 3c0 2-2 3-2 5s2 3 2 5" />
        <path d="M4 17c1.5 2 4.5 3 8 3s6.5-1 8-3" />
      </svg>
    ),
  },
  dining: {
    label: 'Dining',
    tone: 'rose',
    dotColor: 'bg-rose-500',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
      </svg>
    ),
  },
  sight: {
    label: 'Sight',
    tone: 'yellow',
    dotColor: 'bg-amber-400',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
        <circle cx="12" cy="13" r="3" />
      </svg>
    ),
  },
  shop: {
    label: 'Shop',
    tone: 'neutral',
    dotColor: 'bg-slate-400',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  },
  buffer: {
    label: 'Buffer',
    tone: 'slate',
    dotColor: 'bg-slate-400',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 14" />
      </svg>
    ),
  },
};

export function getCategoryMeta(category: ExtendedCategory): CategoryMeta {
  return CATEGORY_META[category];
}

interface CategoryBadgeProps {
  category: ExtendedCategory;
  compact?: boolean;
}

export function CategoryBadge({ category, compact = false }: CategoryBadgeProps) {
  const meta = CATEGORY_META[category];
  return (
    <Badge tone={meta.tone} size="xs">
      {meta.icon}
      {!compact && <span>{meta.label}</span>}
    </Badge>
  );
}
