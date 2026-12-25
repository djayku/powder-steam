'use client';

import { useCallback, useEffect, useState } from 'react';

const KEY_PREFIX = 'ops2027:';

/**
 * SSR-safe localStorage hook scoped to the `ops2027:` key prefix.
 * Hydrates after mount to guarantee zero React hydration mismatches.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const fullKey = key.startsWith(KEY_PREFIX) ? key : `${KEY_PREFIX}${key}`;
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(fullKey);
      if (raw !== null) {
        setStoredValue(JSON.parse(raw) as T);
      }
    } catch {
      // Ignore storage read / JSON parse errors in private browsing
    } finally {
      setHydrated(true);
    }
  }, [fullKey]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next =
          typeof value === 'function'
            ? (value as (prev: T) => T)(prev)
            : value;
        try {
          window.localStorage.setItem(fullKey, JSON.stringify(next));
        } catch {
          // Ignore quota/private-mode errors
        }
        return next;
      });
    },
    [fullKey],
  );

  return [storedValue, setValue, hydrated];
}
