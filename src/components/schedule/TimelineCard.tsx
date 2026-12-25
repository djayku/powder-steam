'use client';

import Link from 'next/link';
import type { ScheduleItem, TimeZoneId } from '@/types/trip';
import { getTimeZoneShortLabel } from '@/lib/time';
import { buildAppleMapsUrl, buildGoogleMapsUrl } from '@/lib/maps';
import { Badge } from '@/components/ui/Badge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { CopyButton } from '@/components/ui/CopyButton';

interface TimelineCardProps {
  item: ScheduleItem;
  timezone: TimeZoneId;
  isPlanBActive: boolean;
  onTogglePlanB: (itemId: string) => void;
  compact?: boolean;
  onCopied?: (msg: string) => void;
}

export function TimelineCard({
  item,
  timezone,
  isPlanBActive,
  onTogglePlanB,
  compact = false,
  onCopied,
}: TimelineCardProps) {
  const tzLabel = getTimeZoneShortLabel(timezone);
  const showingPlanB = Boolean(isPlanBActive && item.planB);
  const activeNav = showingPlanB ? (item.planB?.nav ?? item.nav) : item.nav;
  const hasHardCutoff = item.cutoff?.severity === 'hard';
  const hasSoftCutoff = item.cutoff?.severity === 'soft';

  return (
    <article
      className={`rounded-2xl border bg-[var(--bg-surface)] transition-colors ${
        hasHardCutoff
          ? 'border-[var(--cutoff-vermilion)]/40 shadow-[0_2px_10px_rgba(220,38,38,0.08)]'
          : showingPlanB
            ? 'border-[var(--onsen-amber)]/45 shadow-[0_1px_6px_rgba(217,119,6,0.1)]'
            : 'border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(11,25,44,0.03)]'
      } ${compact ? 'p-3' : 'p-3.5'}`}
    >
      {/* Badges row */}
      <div className="flex flex-wrap items-center gap-1.5">
        <CategoryBadge category={item.category} compact={compact} />

        {!compact && item.track === 'ski' && (
          <Badge tone="glacier">Jason &amp; Kids</Badge>
        )}
        {!compact && item.track === 'nikki' && (
          <Badge tone="amber">Nikki</Badge>
        )}

        {item.tentative && <Badge tone="yellow">Tentative</Badge>}

        {item.costEstimate && (
          <Badge tone="neutral">
            <span className="tabular-nums">{item.costEstimate}</span>
          </Badge>
        )}

        {showingPlanB && <Badge tone="amber">Plan B Active</Badge>}

        {hasHardCutoff && item.cutoff && (
          <Badge tone="vermilion">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--cutoff-vermilion)]" />
            <span className="tabular-nums">Cutoff {item.cutoff.time}</span>
          </Badge>
        )}

        {hasSoftCutoff && item.cutoff && (
          <Badge tone="amber">
            <span className="tabular-nums">Target {item.cutoff.time}</span>
          </Badge>
        )}
      </div>

      {/* Main Title & Subtitle (or swapped Plan B) */}
      <div className="mt-2">
        <h3
          className={`font-bold leading-snug tracking-tight text-[var(--ink-primary)] ${
            compact ? 'text-[13px]' : 'text-[15px]'
          }`}
        >
          {showingPlanB && item.planB ? item.planB.title : item.title}
        </h3>
        {showingPlanB && item.planB ? (
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {item.planB.note}
          </p>
        ) : (
          item.subtitle && (
            <p
              className={`mt-1 leading-relaxed text-[var(--ink-secondary)] ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {item.subtitle}
            </p>
          )
        )}
      </div>

      {/* Hard / Soft Cutoff Callout Banner */}
      {item.cutoff && !showingPlanB && (
        <div
          className={`mt-2.5 rounded-xl border px-2.5 py-2 text-[11px] leading-snug ${
            hasHardCutoff
              ? 'border-[var(--cutoff-vermilion)]/30 bg-[var(--cutoff-vermilion-soft)] text-[var(--cutoff-vermilion)]'
              : 'border-[var(--onsen-amber)]/30 bg-[var(--onsen-amber-soft)] text-[var(--onsen-amber)]'
          }`}
        >
          <span className="tabular-nums font-bold">
            {item.cutoff.time} {tzLabel} · {item.cutoff.label}
          </span>
          {item.cutoff.anchorNote && (
            <span className="mt-0.5 block text-[var(--ink-secondary)]">
              {item.cutoff.anchorNote}
            </span>
          )}
        </div>
      )}

      {/* Guardrail callout (closure, clearance, age, booking) */}
      {item.guardrail && !showingPlanB && (
        <div
          className={`mt-2.5 rounded-xl border px-2.5 py-2 text-[11px] leading-snug ${
            item.guardrail.kind === 'closure' || item.guardrail.kind === 'clearance'
              ? 'border-[var(--onsen-amber)]/30 bg-[var(--onsen-amber-soft)] text-[var(--ink-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
          }`}
        >
          <span className="font-bold uppercase tracking-wide text-[var(--onsen-amber)]">
            {item.guardrail.kind}:
          </span>{' '}
          {item.guardrail.text}
        </div>
      )}

      {/* Plan-B Swap Row */}
      {item.planB && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
              {showingPlanB ? 'Primary Plan' : 'Plan B Available'}
            </div>
            <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
              {showingPlanB ? item.title : item.planB.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onTogglePlanB(item.id)}
            className="shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] transition-transform active:scale-[0.96]"
          >
            {showingPlanB ? 'Use Plan A' : 'Swap'}
          </button>
        </div>
      )}

      {/* Compact Nav & Vault action strip */}
      {(activeNav || item.bookingId) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
          {activeNav && (
            <>
              <a
                href={buildAppleMapsUrl(activeNav)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[var(--glacier-blue-soft)] px-2.5 text-[11px] font-bold text-[var(--glacier-blue)] active:scale-[0.97]"
              >
                <span>Apple Maps</span>
              </a>
              <a
                href={buildGoogleMapsUrl(activeNav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-[11px] font-semibold text-[var(--ink-secondary)] active:scale-[0.97]"
              >
                <span>Google</span>
              </a>
              {!compact && activeNav.addressLocal && (
                <CopyButton
                  value={activeNav.addressLocal}
                  label="Address"
                  copiedLabel="Copied"
                  onCopied={() => onCopied?.(`Copied ${activeNav.nameLocal} address`)}
                />
              )}
            </>
          )}
          {item.bookingId && !compact && (
            <Link
              href={`/vault#${item.bookingId}`}
              className="ml-auto inline-flex min-h-[34px] items-center rounded-xl border border-[var(--border-subtle)] px-2.5 text-[11px] font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Vault →
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
