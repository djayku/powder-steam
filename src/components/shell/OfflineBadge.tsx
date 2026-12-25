'use client';

import { useEffect, useState } from 'react';
import { subscribeSwStatus, type SwStatus } from './ServiceWorkerRegistrar';

export function OfflineBadge() {
  const [swState, setSwState] = useState<SwStatus>('checking');
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribe = subscribeSwStatus((next) => {
      setSwState(next);
    });

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const effectiveState: SwStatus = !isOnline ? 'offline' : swState;

  const badgeConfig: Record<
    SwStatus,
    { label: string; dotClass: string; pillClass: string }
  > = {
    ready: {
      label: 'Offline ready',
      dotClass: 'bg-emerald-500',
      pillClass:
        'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
    caching: {
      label: 'Caching…',
      dotClass: 'bg-[var(--glacier-blue)] animate-pulse',
      pillClass:
        'border-[var(--glacier-blue)]/25 bg-[var(--glacier-blue-soft)] text-[var(--glacier-blue)]',
    },
    offline: {
      label: 'Offline',
      dotClass: 'bg-[var(--onsen-amber)]',
      pillClass:
        'border-[var(--onsen-amber)]/30 bg-[var(--onsen-amber-soft)] text-[var(--onsen-amber)]',
    },
    checking: {
      label: 'Syncing',
      dotClass: 'bg-[var(--ink-muted)] animate-pulse',
      pillClass:
        'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]',
    },
    unsupported: {
      label: 'Online',
      dotClass: 'bg-[var(--glacier-blue)]',
      pillClass:
        'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]',
    },
  };

  const { label, dotClass, pillClass } = badgeConfig[effectiveState];

  return (
    <span
      role="status"
      aria-live="polite"
      data-sw-state={effectiveState}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight ${pillClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}
