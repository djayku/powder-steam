'use client';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RATEABLE_SPOTS } from '@/data/quests';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StaggerItem, StaggerList } from '@/components/ui/MotionPrimitives';
import type { KidId, RateableSpot } from '@/types/trip';

type SpotFilter = 'all' | 'food' | 'onsen';

const STAR_LABELS: Record<number, string> = {
  1: 'Hmm 1/5',
  2: 'Okay 2/5',
  3: 'Good! 3/5',
  4: 'Awesome! 4/5',
  5: 'Best Ever! 5/5',
};

interface RatingBoardProps {
  activeKidId: KidId;
  kidRatings: Record<string, number>;
  allKidRatings: Record<KidId, Record<string, number>>;
  onRate: (spotId: string, stars: number) => void;
}

function getFamilyAverage(
  spotId: string,
  allKidRatings: Record<KidId, Record<string, number>>,
): { avg: number; count: number } | null {
  const vals = Object.values(allKidRatings)
    .map((r) => r[spotId])
    .filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 5);
  if (vals.length === 0) return null;
  const sum = vals.reduce((acc, v) => acc + v, 0);
  return { avg: sum / vals.length, count: vals.length };
}

function SpotRatingCard({
  spot,
  stars,
  familyAvg,
  onRate,
}: {
  spot: RateableSpot;
  stars: number;
  familyAvg: { avg: number; count: number } | null;
  onRate: (spotId: string, stars: number) => void;
}) {
  const prefersReduced = useReducedMotion();

  const handleStar = (val: number) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(10);
    }
    onRate(spot.id, val === stars ? 0 : val);
  };

  return (
    <Card
      tone={stars === 5 ? 'amber' : 'default'}
      className={`space-y-2.5 ${
        stars === 5 ? 'ring-1 ring-[var(--warm-yellow)]/60' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-lg leading-none" aria-hidden="true">
              {spot.kind === 'onsen' ? '♨️' : '🍜'}
            </span>
            <h3 className="break-words text-base font-extrabold leading-tight tracking-tight text-[var(--ink-primary)]">
              {spot.name}
            </h3>
          </div>
          <p className="mt-0.5 text-xs font-semibold text-[var(--ink-muted)]">
            {spot.localName} · Day {spot.dayNumber}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge tone={spot.kind === 'onsen' ? 'amber' : 'rose'}>
            {spot.kind === 'onsen' ? 'Onsen' : 'Food'}
          </Badge>
          {familyAvg && familyAvg.count > 1 && (
            <span className="tabular-nums text-[10px] font-bold text-[var(--ink-muted)]">
              Fam ★ {familyAvg.avg.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* 1-5 Star Selector */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-canvas)] px-2.5 py-1.5">
        <div
          className="flex items-center gap-0.5"
          role="radiogroup"
          aria-label={`Rate ${spot.name} from 1 to 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const filled = value <= stars;
            return (
              <motion.button
                key={value}
                type="button"
                role="radio"
                aria-checked={stars === value}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                onClick={() => handleStar(value)}
                whileTap={prefersReduced ? undefined : { scale: 0.8 }}
                animate={
                  prefersReduced
                    ? undefined
                    : filled && value === stars
                      ? { scale: [1, 1.28, 1] }
                      : { scale: 1 }
                }
                transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                className="flex h-11 w-10 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--glacier-blue)]"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill={filled ? '#FACC15' : 'none'}
                  stroke={filled ? '#CA8A04' : 'currentColor'}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={filled ? '' : 'text-[var(--ink-muted)]/55'}
                  aria-hidden="true"
                >
                  <polygon points="12 2.5 14.9 8.4 21.5 9.3 16.7 13.9 17.9 20.5 12 17.3 6.1 20.5 7.3 13.9 2.5 9.3 9.1 8.4 12 2.5" />
                </svg>
              </motion.button>
            );
          })}
        </div>

        <span
          className={`tabular-nums shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${
            stars > 0
              ? 'bg-[var(--warm-yellow)] text-[var(--alpine-navy)]'
              : 'bg-[var(--bg-surface)] text-[var(--ink-muted)]'
          }`}
        >
          {stars > 0 ? STAR_LABELS[stars] : 'Tap ★'}
        </span>
      </div>
    </Card>
  );
}

export function RatingBoard({
  activeKidId,
  kidRatings,
  allKidRatings,
  onRate,
}: RatingBoardProps) {
  const [spotFilter, setSpotFilter] = useState<SpotFilter>('all');

  const filteredSpots = useMemo(() => {
    if (spotFilter === 'all') return RATEABLE_SPOTS;
    return RATEABLE_SPOTS.filter((s) => s.kind === spotFilter);
  }, [spotFilter]);

  const ratedCount = Object.values(kidRatings).filter((v) => v > 0).length;

  return (
    <div className="space-y-3">
      {/* Filter chips */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All (12)' },
              { id: 'food', label: '🍜 Food (8)' },
              { id: 'onsen', label: '♨️ Onsen (4)' },
            ] as const
          ).map((chip) => {
            const active = spotFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSpotFilter(chip.id)}
                className={`min-h-[38px] rounded-full border px-3 text-xs font-extrabold transition-all active:scale-[0.96] ${
                  active
                    ? 'border-[var(--alpine-navy)] bg-[var(--alpine-navy)] text-[var(--warm-yellow)] dark:border-[var(--warm-yellow)] dark:bg-[var(--warm-yellow)] dark:text-[var(--alpine-navy)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
        <span className="tabular-nums text-xs font-bold text-[var(--ink-muted)]">
          {ratedCount}/{RATEABLE_SPOTS.length} rated
        </span>
      </div>

      {/* Staggered Spot Cards */}
      <StaggerList keyId={`${activeKidId}-${spotFilter}`} className="space-y-2.5">
        {filteredSpots.map((spot) => (
          <StaggerItem key={spot.id}>
            <SpotRatingCard
              spot={spot}
              stars={kidRatings[spot.id] ?? 0}
              familyAvg={getFamilyAverage(spot.id, allKidRatings)}
              onRate={onRate}
            />
          </StaggerItem>
        ))}
      </StaggerList>
    </div>
  );
}
