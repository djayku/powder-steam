'use client';

export interface StorageInfo {
  supported: boolean;
  persisted: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
  cachedEntries: number | null;
}

/** Requests persistent storage so the OS is less likely to evict cached Hokkaido trip assets. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageInfo(): Promise<StorageInfo> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return { supported: false, persisted: false, usageBytes: null, quotaBytes: null, cachedEntries: null };
  }
  let persisted = false;
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  let cachedEntries: number | null = null;

  try {
    if (navigator.storage.persisted) {
      persisted = await navigator.storage.persisted();
    }
  } catch {
    // ignore
  }
  try {
    if (navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      usageBytes = typeof est.usage === 'number' ? est.usage : null;
      quotaBytes = typeof est.quota === 'number' ? est.quota : null;
    }
  } catch {
    // ignore
  }
  try {
    if (typeof caches !== 'undefined') {
      const names = await caches.keys();
      const psNames = names.filter((n) => n.startsWith('powder-steam-'));
      let count = 0;
      for (const name of psNames) {
        const cache = await caches.open(name);
        count += (await cache.keys()).length;
      }
      cachedEntries = count;
    }
  } catch {
    // ignore
  }

  return { supported: true, persisted, usageBytes, quotaBytes, cachedEntries };
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function warmOfflineCaches(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    reg.active?.postMessage({ type: 'WARM_OFFLINE' });
  } catch {
    // ignore
  }
}
