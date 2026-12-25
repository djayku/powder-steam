'use client';

import { useEffect, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';

/** Real clock (30 s tick) that honours the Time Travel simulator (`sim-time`). */
export function useTripClock(tickMs = 30000) {
  const [real, setReal] = useState<number | null>(null);
  const [simMs, setSimMs, hydrated] = useLocalStorage<number | null>('sim-time', null);

  useEffect(() => {
    setReal(Date.now());
    const id = window.setInterval(() => setReal(Date.now()), tickMs);
    return () => window.clearInterval(id);
  }, [tickMs]);

  return { nowMs: simMs ?? real, realMs: real, simMs, setSimMs, ready: real !== null && hydrated };
}
