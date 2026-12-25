'use client';

import { useEffect } from 'react';
import { requestPersistentStorage } from '@/lib/offline';

export type SwStatus = 'checking' | 'caching' | 'ready' | 'offline' | 'unsupported';

const SW_STATUS_EVENT = 'ops2027:sw-status';

declare global {
  interface Window {
    __ops2027SwStatus?: SwStatus;
  }
}

function emitSwStatus(status: SwStatus) {
  window.__ops2027SwStatus = status;
  window.dispatchEvent(new CustomEvent<SwStatus>(SW_STATUS_EVENT, { detail: status }));
}

export function subscribeSwStatus(listener: (status: SwStatus) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;

  if (window.__ops2027SwStatus) {
    listener(window.__ops2027SwStatus);
  }

  const handler = (event: Event) => {
    const custom = event as CustomEvent<SwStatus>;
    if (custom.detail) listener(custom.detail);
  };

  window.addEventListener(SW_STATUS_EVENT, handler);
  return () => window.removeEventListener(SW_STATUS_EVENT, handler);
}

/**
 * Registers /sw.js once on mount and broadcasts offline-ready status
 * to the header OfflineBadge.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      emitSwStatus('unsupported');
      return;
    }

    let cancelled = false;

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js`, {
          scope: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/`,
          updateViaCache: 'none',
        });

        if (cancelled) return;

        const trackWorker = (worker: ServiceWorker | null) => {
          if (!worker) return;
          emitSwStatus('caching');
          worker.addEventListener('statechange', () => {
            if (cancelled) return;
            if (worker.state === 'activated') {
              emitSwStatus('ready');
            }
          });
        };

        if (reg.active && navigator.serviceWorker.controller) {
          emitSwStatus('ready');
        } else if (reg.installing) {
          trackWorker(reg.installing);
        } else if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          trackWorker(reg.waiting);
        } else {
          await navigator.serviceWorker.ready;
          if (!cancelled) emitSwStatus('ready');
        }

        reg.addEventListener('updatefound', () => {
          if (cancelled) return;
          trackWorker(reg.installing);
        });
      } catch {
        if (!cancelled) {
          emitSwStatus(navigator.onLine ? 'unsupported' : 'offline');
        }
      }
    };

    void register();
    void requestPersistentStorage();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
