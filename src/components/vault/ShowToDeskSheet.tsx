'use client';

import { useEffect, useMemo, useState } from 'react';
import { BOOKINGS } from '@/data/bookings';
import { copyTextToClipboard, buildAppleMapsUrl, buildGoogleMapsUrl } from '@/lib/maps';
import type { NavTarget } from '@/types/trip';

interface ShowToDeskSheetProps {
  open: boolean;
  onClose: () => void;
  onCopied?: (message: string) => void;
}

interface DeskTarget {
  id: string;
  title: string;
  subtitle: string;
  nav: NavTarget;
  extra?: string;
}

function buildTargets(): DeskTarget[] {
  const targets: DeskTarget[] = [];
  const seen = new Set<string>();
  for (const b of BOOKINGS) {
    if (!b.nav) continue;
    const key = b.nav.queryEn.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const isCar = b.kind === 'car';
    targets.push({
      id: b.id,
      title: isCar ? '🚐 4WD Delica — レンタカー' : b.title,
      subtitle: b.provider,
      nav: b.nav,
      extra: isCar ? b.refCode : undefined,
    });
  }
  return targets;
}

/**
 * Full-screen, maximum-contrast bilingual "Show to Desk" card.
 * Always light-on-dark inverse regardless of theme — meant to be handed to staff.
 */
export function ShowToDeskSheet({ open, onClose, onCopied }: ShowToDeskSheetProps) {
  const targets = useMemo(buildTargets, []);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setCopied(null);
  }, [open]);

  if (!open || targets.length === 0) return null;
  const target = targets[Math.min(index, targets.length - 1)]!;
  const { nav } = target;

  const flash = (label: string) => {
    setCopied(label);
    onCopied?.(label);
    window.setTimeout(() => setCopied(null), 1800);
  };

  const copy = async (value: string, label: string) => {
    if (!value || value === 'TBD' || value === 'N/A') return;
    const ok = await copyTextToClipboard(value);
    if (ok) flash(label);
  };

  const mapsLabel = `https://www.google.com/maps/search/?api=1&query=${nav.lat},${nav.lng}`;
  const appleUrl = buildAppleMapsUrl(nav);
  const googleUrl = buildGoogleMapsUrl(nav);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Show to desk: ${nav.nameLocal}`}
      className="fixed inset-0 z-[70] flex flex-col bg-white text-black"
    >
      {/* Top bar */}
      <div className="pt-safe flex items-center justify-between border-b-2 border-black/10 px-4 py-3">
        <span className="text-xs font-black tracking-wider uppercase">
          Show to Desk · {index + 1}/{targets.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] min-w-[48px] rounded-full border-2 border-black/15 px-4 text-base font-black"
        >
          閉じる Close
        </button>
      </div>

      {/* Big bilingual card */}
      <div className="flex flex-1 flex-col justify-center gap-5 overflow-y-auto px-5 py-6">
        <div>
          <p className="text-sm font-extrabold tracking-wide text-black/55 uppercase">
            {target.subtitle}
          </p>
          <h1 className="mt-1 text-4xl leading-tight font-black break-words">
            {nav.nameLocal}
          </h1>
          <p className="mt-2 text-2xl font-bold leading-snug break-words text-black/80">
            {nav.addressLocal}
          </p>
        </div>

        {target.extra && (
          <div className="rounded-2xl bg-black px-4 py-3 text-xl font-black text-white">
            予約番号 Reservation: <span className="tabular-nums">{target.extra}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3">
          {nav.phone && nav.phone !== 'TBD' && (
            <button
              type="button"
              onClick={() => void copy(nav.phone!, 'Phone copied')}
              className="flex min-h-[64px] items-center justify-between rounded-2xl border-2 border-black/15 px-4 text-left active:scale-[0.99]"
            >
              <span>
                <span className="block text-xs font-bold text-black/50 uppercase">Phone 電話</span>
                <span className="tabular-nums text-2xl font-black">{nav.phone}</span>
              </span>
              <span className="text-xs font-bold text-black/50">
                {copied === 'Phone copied' ? '✓ Copied' : 'Tap to copy'}
              </span>
            </button>
          )}

          {nav.mapCode && nav.mapCode !== 'N/A' && nav.mapCode !== 'TBD' && (
            <button
              type="button"
              onClick={() => void copy(nav.mapCode!, 'Map code copied')}
              className="flex min-h-[64px] items-center justify-between rounded-2xl border-2 border-black/15 px-4 text-left active:scale-[0.99]"
            >
              <span>
                <span className="block text-xs font-bold text-black/50 uppercase">Mapcode マップコード</span>
                <span className="tabular-nums text-2xl font-black">{nav.mapCode}</span>
              </span>
              <span className="text-xs font-bold text-black/50">
                {copied === 'Map code copied' ? '✓ Copied' : 'Tap to copy'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void copy(nav.addressLocal, 'Japanese address copied')}
            className="flex min-h-[56px] items-center justify-between rounded-2xl border-2 border-black/15 px-4 text-left active:scale-[0.99]"
          >
            <span className="text-base font-bold">Copy Japanese address 住所をコピー</span>
            <span className="text-xs font-bold text-black/50">
              {copied === 'Japanese address copied' ? '✓ Copied' : 'Tap to copy'}
            </span>
          </button>
        </div>

        {nav.parkingNote && (
          <p className="rounded-2xl bg-yellow-200 px-4 py-3 text-base font-bold leading-snug">
            🅿️ {nav.parkingNote}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <a
            href={appleUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[56px] items-center justify-center rounded-2xl bg-black text-base font-black text-white"
          >
            Apple Maps
          </a>
          <a
            href={googleUrl || mapsLabel}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-black text-base font-black"
          >
            Google Maps
          </a>
        </div>
      </div>

      {/* Footer pager */}
      <div className="pb-safe flex items-center gap-3 border-t-2 border-black/10 px-4 py-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="min-h-[56px] flex-1 rounded-2xl border-2 border-black/15 text-lg font-black disabled:opacity-30"
        >
          ← Prev
        </button>
        <button
          type="button"
          disabled={index >= targets.length - 1}
          onClick={() => setIndex((i) => Math.min(targets.length - 1, i + 1))}
          className="min-h-[56px] flex-1 rounded-2xl bg-black text-lg font-black text-white disabled:opacity-30"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
