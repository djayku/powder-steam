'use client';

import { useState } from 'react';
import { PHRASEBOOK } from '@/data/phrasebook';
import { copyTextToClipboard } from '@/lib/maps';
import { Icon } from '@/components/ui/Icon';

export function Phrasebook() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
    }
  };

  return (
    <details className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
        >
          <Icon name="info" size={18} />
        </span>
        <div className="flex-1">
          <p className="text-[15px] font-medium">Phrasebook</p>
          <p className="text-[12px] text-[var(--ink-muted)]">Tap a phrase to copy it to the trip</p>
        </div>
        <Icon name="chevronRight" size={16} className="text-[var(--ink-muted)]" />
      </summary>
      <div className="border-t border-[var(--border-subtle)]">
        {PHRASEBOOK.map((group) => (
          <div key={group.id} className="px-4 py-3">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {group.language} · {group.sub}
            </p>
            <div className="divide-y divide-[var(--border-subtle)]">
              {group.phrases.map((p, idx) => {
                const key = `${group.id}-${idx}`;
                const copied = copiedKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => void copy(key, p.local)}
                    className="flex w-full items-center gap-3 py-2.5 text-left active:opacity-70"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium">{p.en}</span>
                      <span className="block text-[15px]">{p.local}</span>
                      <span className="block text-[11px] text-[var(--ink-muted)]">{p.roman}</span>
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)]">
                      <Icon name={copied ? 'check' : 'copy'} size={15} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
