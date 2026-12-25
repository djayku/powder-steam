'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EXPLORER_QUESTS, KID_PROFILES, RATEABLE_SPOTS } from '@/data/quests';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { StaggerItem, StaggerList } from '@/components/ui/MotionPrimitives';
import { StampCard } from './StampCard';
import { RatingBoard } from './RatingBoard';
import { KidLockOverlay } from './KidLockOverlay';
import type { KidId, LegId } from '@/types/trip';

type QuestsTab = 'stamps' | 'ratings';
type LegFilter = 'all' | LegId;

type QuestsStorage = Record<KidId, string[]>;
type RatingsStorage = Record<KidId, Record<string, number>>;

const INITIAL_QUESTS: QuestsStorage = {
  'kid-11': [],
  'kid-8': [],
  'kid-6': [],
};

const INITIAL_RATINGS: RatingsStorage = {
  'kid-11': {},
  'kid-8': {},
  'kid-6': {},
};

const KID_EMOJI: Record<KidId, string> = {
  'kid-11': '🏂',
  'kid-8': '⛷️',
  'kid-6': '🐧',
};

function getExplorerRank(collectedCount: number, total: number): string {
  const ratio = collectedCount / Math.max(1, total);
  if (ratio >= 1) return '🏆 Powder & Steam Legend!';
  if (ratio >= 0.7) return '🔥 Onsen Master';
  if (ratio >= 0.4) return '❄️ Powder Ranger';
  if (collectedCount >= 1) return '🧭 Snow Scout';
  return '🎒 Ready to Explore!';
}

export function QuestsView() {
  const [activeKidId, setActiveKidId] = useState<KidId>('kid-11');
  const [activeTab, setActiveTab] = useState<QuestsTab>('stamps');
  const [legFilter, setLegFilter] = useState<LegFilter>('all');
  const [kidLocked, setKidLocked] = useState(false);

  // Exact persisted keys: ops2027:quests & ops2027:ratings
  const [questsByKid, setQuestsByKid] = useLocalStorage<QuestsStorage>(
    'quests',
    INITIAL_QUESTS,
  );
  const [ratingsByKid, setRatingsByKid] = useLocalStorage<RatingsStorage>(
    'ratings',
    INITIAL_RATINGS,
  );

  const collectedIds = useMemo(
    () => questsByKid[activeKidId] ?? [],
    [questsByKid, activeKidId],
  );
  const collectedSet = useMemo(() => new Set(collectedIds), [collectedIds]);

  const kidRatings = useMemo(
    () => ratingsByKid[activeKidId] ?? {},
    [ratingsByKid, activeKidId],
  );

  const totalPoints = useMemo(
    () =>
      EXPLORER_QUESTS.reduce(
        (sum, q) => (collectedSet.has(q.id) ? sum + q.points : sum),
        0,
      ),
    [collectedSet],
  );

  const maxPoints = useMemo(
    () => EXPLORER_QUESTS.reduce((sum, q) => sum + q.points, 0),
    [],
  );

  const visibleQuests = useMemo(() => {
    if (legFilter === 'all') return EXPLORER_QUESTS;
    return EXPLORER_QUESTS.filter((q) => q.legId === legFilter);
  }, [legFilter]);

  const ratedSpotCount = useMemo(
    () => Object.values(kidRatings).filter((v) => v > 0).length,
    [kidRatings],
  );

  const toggleQuest = (questId: string) => {
    setQuestsByKid((prev) => {
      const current = prev[activeKidId] ?? [];
      const exists = current.includes(questId);
      const nextList = exists
        ? current.filter((id) => id !== questId)
        : [...current, questId];
      return { ...prev, [activeKidId]: nextList };
    });
  };

  const handleRateSpot = (spotId: string, stars: number) => {
    setRatingsByKid((prev) => {
      const current = { ...(prev[activeKidId] ?? {}) };
      if (stars <= 0) {
        delete current[spotId];
      } else {
        current[spotId] = stars;
      }
      return { ...prev, [activeKidId]: current };
    });
  };

  const activeProfile =
    KID_PROFILES.find((k) => k.id === activeKidId) ?? KID_PROFILES[0]!;
  const rankLabel = getExplorerRank(collectedIds.length, EXPLORER_QUESTS.length);

  return (
    <div className="space-y-4">
      {/* NatGeo Kids Warm Passport Hero */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[var(--warm-yellow)] bg-[var(--alpine-navy)] p-4 text-[var(--snow-white)] shadow-[0_12px_30px_rgba(11,25,44,0.24)]">
        {/* Bold yellow corner accent */}
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--warm-yellow)]/20 blur-xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-md bg-[var(--warm-yellow)] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[var(--alpine-navy)]">
              ★ Explorer Passport
            </span>
            <h1 className="mt-1.5 text-2xl font-black leading-tight tracking-tight text-white">
              Explorer Quests
            </h1>
            <p className="mt-1 text-sm font-bold text-[var(--warm-yellow)]">
              {rankLabel}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="tabular-nums rounded-full bg-white/12 px-2.5 py-1 text-xs font-extrabold text-white">
                🏅 {collectedIds.length}/{EXPLORER_QUESTS.length} stamps
              </span>
              <span className="tabular-nums rounded-full bg-white/12 px-2.5 py-1 text-xs font-extrabold text-[var(--warm-yellow)]">
                ⚡ {totalPoints}/{maxPoints} pts
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-2 backdrop-blur-sm">
            <ProgressRing
              completed={collectedIds.length}
              total={EXPLORER_QUESTS.length}
              size={76}
              strokeWidth={7}
              accentColor="#FACC15"
              onDark
              label={`${activeProfile.defaultName} collected ${collectedIds.length} of ${EXPLORER_QUESTS.length} stamps`}
            />
          </div>
        </div>

        {/* Kid Switcher Pills */}
        <div
          className="mt-4 grid grid-cols-3 gap-2"
          role="tablist"
          aria-label="Choose explorer"
        >
          {KID_PROFILES.map((kid) => {
            const active = kid.id === activeKidId;
            const kidStampCount = (questsByKid[kid.id] ?? []).length;

            return (
              <button
                key={kid.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveKidId(kid.id)}
                className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-2xl border px-2 py-1.5 transition-all active:scale-[0.95] ${
                  active
                    ? 'border-[var(--warm-yellow)] text-[var(--alpine-navy)]'
                    : 'border-white/15 bg-white/8 text-white/85 hover:bg-white/12'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="quests-active-kid-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-0 -z-0 rounded-2xl bg-[var(--warm-yellow)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1 text-xs font-black">
                  <span aria-hidden="true">{KID_EMOJI[kid.id]}</span>
                  <span>Age {kid.age}</span>
                </span>
                <span
                  className={`tabular-nums relative z-10 text-[10px] font-bold ${
                    active ? 'text-[var(--alpine-navy)]/80' : 'text-white/65'
                  }`}
                >
                  {kidStampCount} stamps
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Kid Lock entry */}
      <button
        type="button"
        onClick={() => setKidLocked(true)}
        className="flex min-h-[48px] w-full items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-extrabold text-[var(--ink-primary)] active:scale-[0.99]"
      >
        <span>🔒 Kid Lock Mode</span>
        <span className="text-xs font-bold text-[var(--ink-muted)]">
          Big stamps · Vault hidden
        </span>
      </button>

      {/* Main Mode Switch: Stamps vs Food & Onsen Ratings */}
      <SegmentedControl<QuestsTab>
        ariaLabel="Explorer Quests sections"
        layoutId="quests-mode-switch"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          {
            value: 'stamps',
            label: '🏅 Stamp Book',
            count: collectedIds.length,
          },
          {
            value: 'ratings',
            label: '⭐ Food & Onsen',
            count: ratedSpotCount,
          },
        ]}
      />

      {activeTab === 'stamps' ? (
        <div className="space-y-3">
          {/* Playful Leg Filter Row */}
          <div
            className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ touchAction: 'pan-x' }}
          >
            <div className="flex w-max items-center gap-1.5">
              {(
                [
                  { id: 'all', label: '🌍 All (16)' },
                  { id: 'taipei', label: '🏮 Taipei' },
                  { id: 'furano', label: '🎿 Furano' },
                  { id: 'sapporo', label: '🍜 Sapporo' },
                  { id: 'taoyuan', label: '🐧 Taoyuan' },
                ] as const
              ).map((chip) => {
                const active = legFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setLegFilter(chip.id)}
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
          </div>

          {/* 2-Column Stamp Grid */}
          <StaggerList
            keyId={`${activeKidId}-${legFilter}`}
            className="grid grid-cols-2 gap-3"
          >
            {visibleQuests.map((quest) => (
              <StaggerItem key={quest.id}>
                <StampCard
                  quest={quest}
                  collected={collectedSet.has(quest.id)}
                  onToggle={toggleQuest}
                />
              </StaggerItem>
            ))}
          </StaggerList>
        </div>
      ) : (
        <RatingBoard
          activeKidId={activeKidId}
          kidRatings={kidRatings}
          allKidRatings={ratingsByKid}
          onRate={handleRateSpot}
        />
      )}

      {/* Subtle footer summary */}
      <p className="tabular-nums pb-2 text-center text-[11px] font-semibold text-[var(--ink-muted)]">
        Saved on this device · {EXPLORER_QUESTS.length} stamps &amp; {RATEABLE_SPOTS.length} spots
      </p>

      <AnimatePresence>
        {kidLocked && (
          <KidLockOverlay
            kidName={activeProfile.defaultName}
            kidEmoji={KID_EMOJI[activeKidId]}
            quests={EXPLORER_QUESTS}
            collected={collectedSet}
            onToggle={toggleQuest}
            onExit={() => setKidLocked(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
