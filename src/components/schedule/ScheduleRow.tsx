'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { ScheduleItem } from '@/types/trip';
import { Icon } from '@/components/ui/Icon';
import { categoryMeta } from '@/lib/photos';
import {
  buildGoogleDirectionsUrl,
  buildGoogleMapsUrl,
  copyTextToClipboard,
} from '@/lib/maps';

interface ScheduleRowProps {
  item: ScheduleItem;
  dim?: boolean;
  swapped?: boolean;
  onTogglePlanB?: () => void;
}

function usablePhone(phone?: string): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (!trimmed || trimmed === 'TBD' || trimmed === 'N/A') return null;
  return trimmed;
}

export function ScheduleRow({ item, dim = false, swapped = false, onTogglePlanB }: ScheduleRowProps) {
  const [open, setOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<'address' | 'phone' | null>(null);
  const meta = categoryMeta(item.category);
  const activePlanB = Boolean(item.planB && swapped);
  const activeNav = activePlanB ? (item.planB?.nav ?? item.nav) : item.nav;
  const phone = usablePhone(activeNav?.phone);

  const canExpand = Boolean(
    item.subtitle || item.cutoff || item.guardrail || item.planB || item.nav || item.costEstimate,
  );

  const copyValue = async (field: 'address' | 'phone', value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedField(field);
      window.setTimeout(() => setCopiedField((cur) => (cur === field ? null : cur)), 1500);
    }
  };

  return (
    <div className={dim ? 'opacity-60' : ''}>
      <button
        type="button"
        onClick={() => canExpand && setOpen((v) => !v)}
        aria-expanded={canExpand ? open : undefined}
        className="flex min-h-[52px] w-full items-center gap-3 px-3.5 py-3 text-left active:bg-[var(--alpine-navy-soft)]"
      >
        <span className="w-12 shrink-0 text-[13px] font-medium tabular-nums text-[var(--ink-secondary)]">
          {item.startTime}
        </span>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ background: meta.bg, color: meta.fg }}
        >
          <Icon name={meta.icon} size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium leading-snug">
            {activePlanB ? item.planB!.title : item.title}
          </span>
          {activePlanB && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--onsen-amber)]">
              Plan B active · replaces {item.title}
            </span>
          )}
        </span>
        {item.cutoff && (
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
            style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
          >
            <Icon name="alert" size={11} />
            {item.cutoff.time}
          </span>
        )}
        {canExpand && (
          <Icon
            name="chevronRight"
            size={16}
            className={`shrink-0 text-[var(--ink-muted)] transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          />
        )}
      </button>

      {open && (
        <div className="space-y-2.5 px-3.5 pb-4 pl-[68px] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          {activePlanB ? (
            <p className="text-[var(--ink-primary)]">{item.planB!.note}</p>
          ) : (
            item.subtitle && <p>{item.subtitle}</p>
          )}

          {item.costEstimate && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--alpine-navy-soft)] px-2.5 py-1 text-[12px] font-medium tabular-nums text-[var(--ink-secondary)]">
              <Icon name="currency" size={13} /> {item.costEstimate}
            </p>
          )}

          {item.cutoff && (
            <div
              className="rounded-2xl px-3 py-2"
              style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
            >
              <p className="flex items-center gap-1.5 text-[12px] font-semibold">
                <Icon name="alert" size={13} />
                {item.cutoff.severity === 'hard' ? 'Hard cutoff' : 'Cutoff'} · {item.cutoff.time} · {item.cutoff.label}
              </p>
              {item.cutoff.anchorNote && (
                <p className="mt-0.5 text-[12px] leading-snug opacity-90">{item.cutoff.anchorNote}</p>
              )}
            </div>
          )}

          {item.guardrail && (
            <p className="flex gap-1.5 text-[12px] text-[var(--ink-muted)]">
              <Icon name="info" size={14} className="mt-0.5 shrink-0" />
              <span>{item.guardrail.text}</span>
            </p>
          )}

          {activeNav?.parkingNote && (
            <p
              className="flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-medium"
              style={{ background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }}
            >
              <Icon name="car" size={13} className="mt-0.5 shrink-0" />
              <span>{activeNav.parkingNote}</span>
            </p>
          )}

          {item.planB && (
            <div className="rounded-2xl bg-[var(--alpine-navy-soft)] p-3 text-[12px]">
              <p className="font-semibold uppercase tracking-wide text-[var(--onsen-amber)]">
                {activePlanB ? 'Plan A (original)' : 'Plan B backup'}
              </p>
              <p className="mt-0.5 font-medium text-[var(--ink-primary)]">
                {activePlanB ? item.title : item.planB.title}
              </p>
              <p className="text-[var(--ink-muted)]">
                {activePlanB ? (item.subtitle ?? 'Original scheduled stop') : item.planB.note}
              </p>
              {onTogglePlanB && (
                <button
                  type="button"
                  onClick={onTogglePlanB}
                  aria-pressed={activePlanB}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold active:scale-95"
                  style={
                    activePlanB
                      ? { background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)', borderColor: 'transparent' }
                      : { borderColor: 'var(--border-strong)', background: 'var(--bg-surface)', color: 'var(--ink-primary)' }
                  }
                >
                  <Icon name="sync" size={14} />
                  {activePlanB ? 'Revert to Plan A' : 'Swap to Plan B'}
                </button>
              )}
            </div>
          )}

          {activeNav && (
            <div className="flex flex-wrap gap-2 pt-0.5">
              <a
                href={buildGoogleDirectionsUrl(activeNav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-white active:opacity-90"
                style={{ background: 'var(--glacier-blue)' }}
              >
                <Icon name="directions" size={16} /> Directions
              </a>
              <Link
                href={`/drive?stop=${item.id}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold text-[var(--ink-primary)] active:scale-95"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name="car" size={15} /> Drive mode
              </Link>
              <a
                href={buildGoogleMapsUrl(activeNav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium active:scale-95"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name="search" size={15} /> Maps
              </a>
              {phone && (
                <button
                  type="button"
                  onClick={() => void copyValue('phone', phone)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 font-mono text-[12px] font-semibold active:scale-95"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <Icon name={copiedField === 'phone' ? 'check' : 'phone'} size={14} />
                  {copiedField === 'phone' ? 'Copied' : phone}
                </button>
              )}
              <button
                type="button"
                onClick={() => void copyValue('address', activeNav.addressLocal)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium active:scale-95"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name={copiedField === 'address' ? 'check' : 'copy'} size={15} />
                {copiedField === 'address' ? 'Copied' : 'Address'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
