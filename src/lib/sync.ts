/** Partner State Sync — offline snapshot export / merge via URL code. */

export const SYNC_KEYS = [
  'completed-blockers',
  'checked-packing',
  'planb-swaps',
  'expenses',
  'fx-rates',
] as const;

export interface SyncPayload {
  v: 1;
  at: number;
  data: Partial<Record<(typeof SYNC_KEYS)[number], unknown>>;
}

const PREFIX = 'ops2027:';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function exportSnapshot(): SyncPayload {
  const data: SyncPayload['data'] = {};
  for (const key of SYNC_KEYS) {
    try {
      const raw = window.localStorage.getItem(`${PREFIX}${key}`);
      if (raw !== null) data[key] = JSON.parse(raw) as unknown;
    } catch {
      // skip unreadable entries
    }
  }
  return { v: 1, at: Date.now(), data };
}

export function encodeSnapshot(payload: SyncPayload): string {
  return toBase64Url(JSON.stringify(payload));
}

export function buildSyncLink(payload: SyncPayload): string {
  const code = encodeSnapshot(payload);
  return `${window.location.origin}${window.location.pathname}#sync=${code}`;
}

export function parseSyncCode(input: string): SyncPayload | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let code = trimmed;
  const hashIdx = trimmed.indexOf('#sync=');
  if (hashIdx >= 0) code = trimmed.slice(hashIdx + 6);
  else if (trimmed.includes('?sync=')) code = trimmed.split('?sync=')[1]!.split('#')[0]!;
  try {
    const parsed = JSON.parse(fromBase64Url(code)) as SyncPayload;
    if (!parsed || parsed.v !== 1 || typeof parsed.data !== 'object' || parsed.data === null) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Unions arrays (deduping objects by `id` when present), deep-merges objects, lets imported scalars win. */
function mergeValue(local: unknown, incoming: unknown): unknown {
  if (Array.isArray(local) && Array.isArray(incoming)) {
    const hasIds = [...local, ...incoming].every(
      (item) => isPlainObject(item) && typeof item.id === 'string',
    );
    if (hasIds) {
      const map = new Map<string, unknown>();
      for (const item of local as { id: string }[]) map.set(item.id, item);
      for (const item of incoming as { id: string }[]) map.set(item.id, item);
      return [...map.values()];
    }
    return Array.from(new Set([...local, ...incoming]));
  }
  if (isPlainObject(local) && isPlainObject(incoming)) {
    const next: Record<string, unknown> = { ...local };
    for (const [k, v] of Object.entries(incoming)) {
      next[k] = k in next ? mergeValue(next[k], v) : v;
    }
    return next;
  }
  return incoming;
}

export function countSnapshotItems(data: SyncPayload['data']): number {
  let count = 0;
  for (const value of Object.values(data)) {
    if (Array.isArray(value)) count += value.length;
    else if (isPlainObject(value)) {
      for (const inner of Object.values(value)) {
        if (Array.isArray(inner)) count += inner.length;
        else if (isPlainObject(inner)) count += Object.keys(inner).length;
      }
    }
  }
  return count;
}

/** Applies an imported snapshot to localStorage. Returns number of keys written. */
export function applySnapshot(
  payload: SyncPayload,
  mode: 'merge' | 'replace',
): number {
  let written = 0;
  for (const key of SYNC_KEYS) {
    if (!(key in payload.data)) continue;
    const incoming = payload.data[key];
    let value: unknown = incoming;
    if (mode === 'merge') {
      try {
        const raw = window.localStorage.getItem(`${PREFIX}${key}`);
        const local = raw !== null ? (JSON.parse(raw) as unknown) : undefined;
        value = local === undefined ? incoming : mergeValue(local, incoming);
      } catch {
        value = incoming;
      }
    }
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
      written += 1;
    } catch {
      // quota / private-mode — skip
    }
  }
  return written;
}

/** If the page was opened from a #sync= link, return the pending payload. */
export function readHashSync(): SyncPayload | null {
  if (typeof window === 'undefined') return null;
  return parseSyncCode(window.location.hash);
}
