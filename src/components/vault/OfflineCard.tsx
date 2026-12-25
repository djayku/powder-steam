'use client';

import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import {
  formatBytes,
  getStorageInfo,
  requestPersistentStorage,
  warmOfflineCaches,
  type StorageInfo,
} from '@/lib/offline';

export function OfflineCard() {
  const [info, setInfo] = useState<StorageInfo | null>(null);
  const [warming, setWarming] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    const next = await getStorageInfo();
    setInfo(next);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handlePersist = async () => {
    const granted = await requestPersistentStorage();
    await load();
    setNote(granted ? 'Storage protected from eviction' : 'Browser manages storage automatically');
    window.setTimeout(() => setNote(null), 2600);
  };

  const handleWarm = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setNote('Connect to Wi-Fi to refresh cached assets');
      return;
    }
    setWarming(true);
    await warmOfflineCaches();
    await requestPersistentStorage();
    window.setTimeout(() => {
      void load();
      setWarming(false);
      setNote('Offline routes, pages & map style cached');
      window.setTimeout(() => setNote(null), 2600);
    }, 800);
  };

  return (
    <section
      aria-label="Offline storage"
      className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
            Offline Readiness
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
            {info
              ? `${info.cachedEntries ?? 0} cached files · ${formatBytes(info.usageBytes)} stored`
              : 'Checking device cache…'}
          </p>
        </div>
        {info?.supported && (
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={
              info.persisted
                ? { background: 'rgba(16,185,129,0.14)', color: '#10b981' }
                : { background: 'var(--alpine-navy-soft)', color: 'var(--ink-secondary)' }
            }
          >
            <Icon name={info.persisted ? 'check' : 'lock'} size={12} />
            {info.persisted ? 'Protected' : 'Standard'}
          </span>
        )}
      </div>

      <p className="mt-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
        Map tiles, Open-Meteo forecasts, JMA advisories &amp; FX rates cache automatically as you browse so Hokkaido signal drops never blank the app.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleWarm()}
          disabled={warming}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-white active:opacity-90 disabled:opacity-60"
          style={{ background: 'var(--glacier-blue)' }}
        >
          <Icon name="download" size={15} className={warming ? 'animate-pulse' : undefined} />
          {warming ? 'Caching…' : 'Refresh offline cache'}
        </button>
        {info?.supported && !info.persisted && (
          <button
            type="button"
            onClick={() => void handlePersist()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 text-[12px] font-semibold text-[var(--ink-primary)] active:scale-95"
          >
            <Icon name="lock" size={14} /> Protect storage
          </button>
        )}
      </div>

      {note && (
        <p role="status" aria-live="polite" className="mt-2 text-[12px] font-medium text-[var(--glacier-blue)]">
          {note}
        </p>
      )}
    </section>
  );
}
