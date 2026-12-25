'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { ExplorerQuest } from '@/types/trip';

interface KidLockOverlayProps {
  kidName: string;
  kidEmoji: string;
  quests: ExplorerQuest[];
  collected: Set<string>;
  onToggle: (questId: string) => void;
  onExit: () => void;
}

const HOLD_MS = 1500;

/** Full-screen kid-safe stamp mode: big taps, no Vault, hold-to-exit. */
export function KidLockOverlay({
  kidName,
  kidEmoji,
  quests,
  collected,
  onToggle,
  onExit,
}: KidLockOverlayProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  const startHold = () => {
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      onExit();
    }, HOLD_MS);
  };

  const cancelHold = () => {
    setHolding(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={`Kid Lock — ${kidName}`}
      className="fixed inset-0 z-[80] flex flex-col bg-[var(--alpine-navy)] text-white"
    >
      <div className="pt-safe flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[10px] font-black tracking-widest text-[var(--warm-yellow)] uppercase">
            🔒 Kid Lock
          </p>
          <h2 className="truncate text-xl font-black">
            {kidEmoji} {kidName}
          </h2>
        </div>
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          className="relative min-h-[52px] min-w-[120px] touch-none overflow-hidden rounded-full border-2 border-white/25 px-4 text-xs font-black text-white/85 select-none"
        >
          {holding && (
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: HOLD_MS / 1000, ease: 'linear' }}
              className="absolute inset-y-0 left-0 bg-white/20"
            />
          )}
          <span className="relative z-10">Hold to exit</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <p className="mb-3 text-xs font-bold text-white/60">
          Tap a stamp when you finish it · {collected.size}/{quests.length} collected
        </p>
        <div className="grid grid-cols-2 gap-3">
          {quests.map((quest) => {
            const done = collected.has(quest.id);
            return (
              <motion.button
                key={quest.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onToggle(quest.id)}
                aria-pressed={done}
                className={`flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-3xl border-2 px-3 py-4 text-center transition-colors ${
                  done
                    ? 'border-[var(--warm-yellow)] bg-[var(--warm-yellow)] text-[var(--alpine-navy)]'
                    : 'border-white/15 bg-white/8 text-white'
                }`}
              >
                <span className="text-4xl leading-none" aria-hidden="true">
                  {done ? '⭐' : quest.emoji}
                </span>
                <span className="text-sm font-black leading-tight">{quest.title}</span>
                <span
                  className={`text-[10px] font-black uppercase ${
                    done ? 'text-[var(--alpine-navy)]/70' : 'text-[var(--warm-yellow)]'
                  }`}
                >
                  {done ? 'Collected' : `+${quest.points} pts`}
                </span>
              </motion.button>
            );
          })}
        </div>
        <div className="h-8" />
      </div>
    </motion.div>
  );
}
