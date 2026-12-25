import type { IconName } from '@/components/ui/Icon';

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}

export const LEG_PHOTO: Record<string, string> = {
  taipei: '/photos/dihua.jpg',
  furano: '/photos/furano.jpg',
  sapporo: '/photos/sapporo.jpg',
  taoyuan: '/photos/xpark.jpg',
};

/** Photo for a given day, adding flavour for its headline. */
export function dayPhoto(legId: string, headline: string): string {
  if (legId === 'furano' && /Blue Pond|Shirogane/i.test(headline)) return '/photos/biei.jpg';
  if (legId === 'sapporo' && /Odori|T38|Jozankei/i.test(headline)) return '/photos/odori.jpg';
  if (legId === 'taoyuan' && /Qingpu|Outlet/i.test(headline)) return '/photos/qingpu.jpg';
  return LEG_PHOTO[legId] ?? '/photos/furano.jpg';
}

export interface CategoryMeta {
  icon: IconName;
  bg: string;
  fg: string;
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  flight: { icon: 'plane', bg: 'rgba(26,115,232,0.12)', fg: '#1a73e8' },
  lodging: { icon: 'bed', bg: 'rgba(132,48,206,0.12)', fg: '#8430ce' },
  drive: { icon: 'car', bg: 'rgba(24,128,56,0.12)', fg: '#188038' },
  ski: { icon: 'snow', bg: 'rgba(26,115,232,0.12)', fg: '#1a73e8' },
  onsen: { icon: 'waves', bg: 'rgba(197,34,31,0.10)', fg: '#c5221f' },
  dining: { icon: 'food', bg: 'rgba(234,134,0,0.14)', fg: '#b06000' },
  sight: { icon: 'camera', bg: 'rgba(24,128,56,0.12)', fg: '#188038' },
  shop: { icon: 'bag', bg: 'rgba(197,34,31,0.10)', fg: '#c5221f' },
};

const FALLBACK: CategoryMeta = { icon: 'pin', bg: 'rgba(95,99,104,0.12)', fg: '#5f6368' };

export function categoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category] ?? FALLBACK;
}
