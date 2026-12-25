'use client';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { buildAppleDirectionsUrl, buildGoogleDirectionsUrl } from '@/lib/maps';
import type { NavTarget } from '@/types/trip';

const REPARK_TANUKI_NAV: NavTarget = {
  queryEn: 'Repark Tanuki Sapporo Tanukikoji',
  nameLocal: '三井のリパーク 札幌狸小路周辺',
  addressLocal: '北海道札幌市中央区南3条西5丁目周辺',
  lat: 43.0569,
  lng: 141.3518,
};

const BE_KOBE_CTS_NAV: NavTarget = {
  queryEn: 'BE KOBE Car Rental 226-1 Misawa Tomakomai',
  nameLocal: 'BE KOBE レンタカー 新千歳空港店',
  addressLocal: '北海道苫小牧市美沢226-1',
  lat: 42.7528,
  lng: 141.6826,
};

export function DriveGuardrails() {
  const [offlineMapsReady, setOfflineMapsReady] = useLocalStorage<boolean>(
    'offline-maps-ready',
    false,
  );

  return (
    <div className="space-y-3">
      {/* Garage Clearance & CTS Return Guardrails */}
      <Card tone="vermilion" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[var(--cutoff-vermilion-soft)] text-[var(--cutoff-vermilion)]"
              aria-hidden="true"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </span>
            <h2 className="text-sm font-bold tracking-tight text-[var(--ink-primary)]">
              Delica Height &amp; Return Guardrails
            </h2>
          </div>
          <Badge tone="vermilion">Hard Limits</Badge>
        </div>

        {/* Height & karaksa garage row */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-xs font-bold text-[var(--ink-primary)]">
              karaksa Sapporo Vertical Garage
            </p>
            <span className="tabular-nums rounded-lg bg-[var(--onsen-amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--onsen-amber)]">
              2.05 m limit
            </span>
          </div>
          <p className="tabular-nums mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Delica D:5 is <strong className="text-[var(--ink-primary)]">1,875 mm</strong> (clears ONLY with{' '}
            <strong className="text-[var(--cutoff-vermilion)]">NO roof box</strong>). Garage fee{' '}
            <strong className="text-[var(--ink-primary)]">~¥2,300/24h</strong>.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
            <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">
              Backup lot: <strong className="text-[var(--ink-primary)]">Repark Tanuki</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <a
                href={buildAppleDirectionsUrl(REPARK_TANUKI_NAV)}
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--ink-primary)] transition-transform active:scale-[0.96]"
              >
                Apple Maps
              </a>
              <a
                href={buildGoogleDirectionsUrl(REPARK_TANUKI_NAV)}
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--glacier-blue)]/30 bg-[var(--glacier-blue-soft)] px-2.5 text-[11px] font-semibold text-[var(--glacier-blue)] transition-transform active:scale-[0.96]"
              >
                Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* CTS Return & BR115 cutoff row */}
        <div className="rounded-xl border border-[var(--cutoff-vermilion)]/25 bg-[var(--cutoff-vermilion-soft)]/45 p-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <p className="text-xs font-bold text-[var(--ink-primary)]">
              Sun Apr 4 · CTS Return &amp; BR115
            </p>
            <span className="tabular-nums rounded-lg bg-[var(--cutoff-vermilion)] px-2 py-0.5 text-[11px] font-bold text-white">
              13:30 target · 14:00 max
            </span>
          </div>
          <p className="tabular-nums mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Return Delica to BE KOBE CTS (Misawa 226-1) by{' '}
            <strong className="text-[var(--ink-primary)]">13:30</strong> (14:00 hard max).{' '}
            <strong className="text-[var(--cutoff-vermilion)]">
              BR115 check-in cutoff 15:15 JST
            </strong>{' '}
            (departs 16:15).
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <a
              href={buildAppleDirectionsUrl(BE_KOBE_CTS_NAV)}
              className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--ink-primary)] transition-transform active:scale-[0.96]"
            >
              BE KOBE · Apple Maps
            </a>
            <a
              href={buildGoogleDirectionsUrl(BE_KOBE_CTS_NAV)}
              rel="noopener noreferrer"
              className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--glacier-blue)]/30 bg-[var(--glacier-blue-soft)] px-2.5 text-[11px] font-semibold text-[var(--glacier-blue)] transition-transform active:scale-[0.96]"
            >
              BE KOBE · Google Maps
            </a>
          </div>
        </div>
      </Card>

      {/* Pinned Note: Pre-download Hokkaido offline maps in Google Maps */}
      <Card tone="glacier" className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm" aria-hidden="true">
              📌
            </span>
            <p className="text-xs font-bold tracking-tight text-[var(--ink-primary)]">
              Pinned: Pre-download Hokkaido Offline Maps
            </p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            In Google Maps → Offline Maps, download{' '}
            <strong className="text-[var(--ink-primary)]">
              CTS · Furano · Biei · Sapporo · Jozankei
            </strong>{' '}
            on Wi-Fi before Day 2. Cell signal drops around Shirogane Blue Pond &amp; mountain passes.
          </p>
        </div>

        <button
          type="button"
          role="checkbox"
          aria-checked={offlineMapsReady}
          onClick={() => setOfflineMapsReady((prev) => !prev)}
          className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all active:scale-[0.96] ${
            offlineMapsReady
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'border-[var(--glacier-blue)]/35 bg-[var(--glacier-blue-soft)] text-[var(--glacier-blue)]'
          }`}
        >
          <span>{offlineMapsReady ? 'Saved ✓' : 'Mark saved'}</span>
        </button>
      </Card>
    </div>
  );
}
