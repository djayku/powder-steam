'use client';

import { useEffect, useState } from 'react';
import { Sheet } from '@/components/ui/Card';
import { copyTextToClipboard } from '@/lib/maps';
import {
  applySnapshot,
  buildSyncLink,
  countSnapshotItems,
  exportSnapshot,
  parseSyncCode,
  readHashSync,
} from '@/lib/sync';

interface PartnerSyncSheetProps {
  open: boolean;
  onClose: () => void;
  onToast?: (message: string) => void;
}

/** Partner State Sync: export/import a code that carries checklists, quests & ratings. */
export function PartnerSyncSheet({ open, onClose, onToast }: PartnerSyncSheetProps) {
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setMessage(null);
    const hashPayload = readHashSync();
    if (hashPayload) {
      setPasted(JSON.stringify({ __fromHash: true }));
      setPendingCount(countSnapshotItems(hashPayload.data));
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {
        // ignore
      }
    } else {
      setPasted('');
      setPendingCount(null);
    }
  }, [open]);

  const handleGenerate = async () => {
    const payload = exportSnapshot();
    const full = buildSyncLink(payload);
    setCode(full);
    const ok = await copyTextToClipboard(full);
    setMessage(
      ok
        ? `Copied sync link (${countSnapshotItems(payload.data)} items)`
        : 'Generated — long-press the box below to copy',
    );
    onToast?.(ok ? 'Sync link copied' : 'Sync link ready');
  };

  const handleApply = (mode: 'merge' | 'replace') => {
    const payload = parseSyncCode(pasted);
    if (!payload) {
      setMessage('That code could not be read. Paste the full link or code.');
      return;
    }
    const written = applySnapshot(payload, mode);
    setMessage(`${mode === 'merge' ? 'Merged' : 'Replaced'} ${written} data sets — reloading…`);
    window.setTimeout(() => window.location.reload(), 700);
  };

  return (
    <Sheet open={open} onClose={onClose} title="🔄 Partner State Sync">
      <div className="space-y-4 text-sm">
        <p className="text-[var(--ink-secondary)]">
          Share checklists, quest stamps and ratings between two phones — works fully offline,
          no account needed.
        </p>

        <section className="space-y-2">
          <h3 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            1 · Send my state
          </h3>
          <button
            type="button"
            onClick={() => void handleGenerate()}
            className="min-h-[48px] w-full rounded-xl bg-[var(--glacier-blue)] px-4 text-sm font-extrabold text-white active:scale-[0.99]"
          >
            Copy sync link
          </button>
          {code && (
            <textarea
              readOnly
              value={code}
              rows={3}
              aria-label="Sync link"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[10px] break-all text-[var(--ink-secondary)]"
            />
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            2 · Receive partner state
          </h3>
          <textarea
            value={pasted.startsWith('{"__fromHash"') ? '' : pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={3}
            placeholder="Paste partner's sync link or code…"
            aria-label="Paste sync code"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[11px] text-[var(--ink-primary)]"
          />
          {pendingCount !== null && (
            <p className="text-xs font-semibold text-[var(--onsen-amber)]">
              Incoming link detected · {pendingCount} items · choose Merge or Replace below.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleApply('merge')}
              className="min-h-[48px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-extrabold text-[var(--ink-primary)]"
            >
              Merge (keep both)
            </button>
            <button
              type="button"
              onClick={() => handleApply('replace')}
              className="min-h-[48px] rounded-xl border border-[var(--cutoff-vermilion)]/40 text-sm font-extrabold text-[var(--cutoff-vermilion)]"
            >
              Replace all
            </button>
          </div>
        </section>

        {message && (
          <p role="status" className="rounded-xl bg-[var(--glacier-blue-soft)] px-3 py-2 text-xs font-bold text-[var(--glacier-blue)]">
            {message}
          </p>
        )}
      </div>
    </Sheet>
  );
}
