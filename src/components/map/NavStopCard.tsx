'use client';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { CopyButton } from '@/components/ui/CopyButton';
import { buildAppleDirectionsUrl, buildGoogleDirectionsUrl } from '@/lib/maps';
import type { NavTarget, ScheduleCategory, ScheduleItem } from '@/types/trip';

export interface MapStopEntry {
  id: string;
  index: number;
  startTime: string;
  endTime?: string;
  title: string;
  category: ScheduleCategory;
  nav: NavTarget;
  cutoff?: ScheduleItem['cutoff'];
  guardrail?: ScheduleItem['guardrail'];
  planB?: ScheduleItem['planB'];
}

function isCopyableValue(val?: string): boolean {
  if (!val) return false;
  const trimmed = val.trim().toUpperCase();
  return trimmed.length > 0 && trimmed !== 'TBD' && trimmed !== 'N/A';
}

export function NavStopCard({ stop }: { stop: MapStopEntry }) {
  const { nav } = stop;
  const phoneDisplay = nav.phone && nav.phone.trim().length > 0 ? nav.phone : 'TBD';
  const mapCodeDisplay = nav.mapCode && nav.mapCode.trim().length > 0 ? nav.mapCode : 'TBD';
  const tone =
    stop.cutoff?.severity === 'hard'
      ? 'vermilion'
      : stop.guardrail?.kind === 'clearance'
        ? 'amber'
        : 'default';

  return (
    <Card tone={tone} className="space-y-3">
      {/* Top row: stop index, time, category, drive mins */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="tabular-nums flex h-6 min-w-[24px] items-center justify-center rounded-lg bg-[var(--alpine-navy)] px-1.5 text-[11px] font-bold text-white dark:bg-[var(--glacier-blue)]">
            {String(stop.index).padStart(2, '0')}
          </span>
          <span className="tabular-nums text-xs font-bold text-[var(--ink-secondary)]">
            {stop.startTime}
            {stop.endTime ? `–${stop.endTime}` : ''}
          </span>
          <CategoryBadge category={stop.category} />
        </div>

        {typeof nav.driveMinsFromPrev === 'number' && (
          <Badge tone="glacier">
            ~
            {nav.driveMinsFromPrev >= 60
              ? `${Math.floor(nav.driveMinsFromPrev / 60)}h ${nav.driveMinsFromPrev % 60}m`
              : `${nav.driveMinsFromPrev}m`}{' '}
            drive
          </Badge>
        )}
      </div>

      {/* Local JP/ZH name + English name */}
      <div className="min-w-0 space-y-0.5">
        <h3 className="break-words text-base font-bold leading-snug tracking-tight text-[var(--ink-primary)]">
          {nav.nameLocal}
        </h3>
        <p className="break-words text-xs font-semibold text-[var(--ink-secondary)]">
          {nav.queryEn}
        </p>
        {stop.title && !stop.title.toLowerCase().includes(nav.queryEn.toLowerCase().slice(0, 12)) && (
          <p className="text-[11px] text-[var(--ink-muted)]">{stop.title}</p>
        )}
      </div>

      {/* Address + Phone + MapCode */}
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Address
          </p>
          <p className="mt-0.5 break-words text-xs font-medium leading-snug text-[var(--ink-primary)]">
            {nav.addressLocal}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Phone (Car GPS)
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`tabular-nums truncate text-xs font-semibold ${
                  isCopyableValue(phoneDisplay)
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                {phoneDisplay}
              </span>
              {isCopyableValue(phoneDisplay) && (
                <CopyButton value={phoneDisplay} label="Copy" size="sm" variant="mono" />
              )}
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              MapCode
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`tabular-nums truncate font-mono text-xs font-semibold ${
                  isCopyableValue(mapCodeDisplay)
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                {mapCodeDisplay}
              </span>
              {isCopyableValue(mapCodeDisplay) && (
                <CopyButton value={mapCodeDisplay} label="Copy" size="sm" variant="mono" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Parking note / Cutoff / Guardrail */}
      {(nav.parkingNote || stop.cutoff || stop.guardrail) && (
        <div className="space-y-1.5">
          {stop.cutoff && (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--cutoff-vermilion)]/30 bg-[var(--cutoff-vermilion-soft)]/50 px-3 py-2 text-xs">
              <span className="tabular-nums shrink-0 font-bold text-[var(--cutoff-vermilion)]">
                {stop.cutoff.time}
              </span>
              <span className="min-w-0 text-[var(--ink-primary)]">
                <strong>{stop.cutoff.label}</strong>
                {stop.cutoff.anchorNote ? ` — ${stop.cutoff.anchorNote}` : ''}
              </span>
            </div>
          )}
          {nav.parkingNote && (
            <p className="rounded-xl border border-[var(--onsen-amber)]/25 bg-[var(--onsen-amber-soft)]/45 px-3 py-2 text-xs leading-snug text-[var(--ink-primary)]">
              <strong className="text-[var(--onsen-amber)]">Parking:</strong> {nav.parkingNote}
            </p>
          )}
          {stop.guardrail && !nav.parkingNote && (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs leading-snug text-[var(--ink-secondary)]">
              {stop.guardrail.text}
            </p>
          )}
        </div>
      )}

      {/* Primary One-Tap Navigation & Copy Row */}
      <div className="grid grid-cols-3 gap-2">
        <a
          href={buildAppleDirectionsUrl(nav)}
          className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[var(--alpine-navy)] px-2 text-xs font-bold text-white shadow-sm transition-transform active:scale-[0.96] dark:bg-white dark:text-[var(--alpine-navy)]"
        >
          <span aria-hidden="true"></span>
          <span className="truncate">Apple Maps</span>
        </a>
        <a
          href={buildGoogleDirectionsUrl(nav)}
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[var(--glacier-blue)] px-2 text-xs font-bold text-white shadow-sm transition-transform active:scale-[0.96]"
        >
          <span className="truncate">Google Maps</span>
        </a>
        <CopyButton
          value={nav.addressLocal}
          label="Copy Addr"
          copiedLabel="Copied!"
          size="md"
          variant="pill"
          className="w-full justify-center px-2"
        />
      </div>

      {/* Optional Plan B backup nav target (e.g. Repark Tanuki, Hoheikyo Onsen) */}
      {stop.planB?.nav && (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)]/70 p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--onsen-amber)]">
                Backup Stop · Plan B
              </p>
              <p className="truncate text-xs font-bold text-[var(--ink-primary)]">
                {stop.planB.nav.nameLocal} ({stop.planB.title})
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={buildAppleDirectionsUrl(stop.planB.nav)}
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-semibold text-[var(--ink-primary)] transition-transform active:scale-[0.96]"
              >
                Apple
              </a>
              <a
                href={buildGoogleDirectionsUrl(stop.planB.nav)}
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--glacier-blue)]/30 bg-[var(--glacier-blue-soft)] px-2.5 text-[11px] font-semibold text-[var(--glacier-blue)] transition-transform active:scale-[0.96]"
              >
                Google
              </a>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
