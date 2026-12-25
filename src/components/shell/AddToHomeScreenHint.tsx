'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocalStorage } from '@/hooks/useLocalStorage';

/**
 * Dismissible one-time iOS "Add to Home Screen" hint.
 * Persists dismissal in localStorage (`ops2027:a2hs-dismissed`) and never shows
 * when already running in standalone PWA mode.
 */
export function AddToHomeScreenHint() {
  const [dismissed, setDismissed, hydrated] = useLocalStorage<boolean>(
    'a2hs-dismissed',
    false,
  );
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      nav.standalone === true;

    if (isStandalone) {
      setEligible(false);
      return;
    }

    const ua = nav.userAgent || '';
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
    const isNarrowMobile = window.matchMedia('(max-width: 640px)').matches;

    setEligible(isIos || isNarrowMobile);
  }, []);

  const show = hydrated && eligible && !dismissed;

  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          aria-label="Add to Home Screen tip"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-[var(--glacier-blue)]/25 bg-[var(--bg-surface)] px-3.5 py-2.5 shadow-[0_2px_10px_rgba(2,132,199,0.08)]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--glacier-blue-soft)] text-[var(--glacier-blue)]"
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v12" />
                  <path d="m7 8 5-5 5 5" />
                  <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-tight text-[var(--ink-primary)]">
                  Install for offline Hokkaido access
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                  Tap <span className="font-semibold text-[var(--glacier-blue)]">Share ⤴</span> →{' '}
                  <span className="font-semibold text-[var(--ink-primary)]">Add to Home Screen</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss Add to Home Screen hint"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[var(--ink-muted)] transition-transform hover:text-[var(--ink-primary)] active:scale-95"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
