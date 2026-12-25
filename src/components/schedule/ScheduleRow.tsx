'use client';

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
}

export function ScheduleRow({ item, dim = false }: ScheduleRowProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const meta = categoryMeta(item.category);
  const canExpand = Boolean(
    item.subtitle || item.cutoff || item.guardrail || item.planB || item.nav || item.costEstimate,
  );

  const copyAddress = async () => {
    if (!item.nav) return;
    const ok = await copyTextToClipboard(item.nav.addressLocal);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className={dim ? 'opacity-55' : ''}>
      <button
        type="button"
        onClick={() => canExpand && setOpen((v) => !v)}
        aria-expanded={canExpand ? open : undefined}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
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
        <span className="min-w-0 flex-1 truncate text-[15px] font-medium leading-snug">
          {item.title}
        </span>
        {item.cutoff && (
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
            style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
          >
            {item.cutoff.time}
          </span>
        )}
        {canExpand && (
          <Icon
            name={open ? 'chevronLeft' : 'chevronRight'}
            size={16}
            className="shrink-0 text-[var(--ink-muted)]"
          />
        )}
      </button>

      {open && (
        <div className="space-y-2.5 px-3.5 pb-4 pl-[70px] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          {item.subtitle && <p>{item.subtitle}</p>}

          {item.cutoff && (
            <div
              className="rounded-2xl px-3 py-2"
              style={{ background: 'var(--cutoff-vermilion-soft)', color: 'var(--cutoff-vermilion)' }}
            >
              <p className="text-[12px] font-semibold">
                {item.cutoff.time} · {item.cutoff.label}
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

          {item.planB && (
            <p className="text-[12px] text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink-secondary)]">Plan B · </span>
              {item.planB.title} — {item.planB.note}
            </p>
          )}

          {item.nav && (
            <div className="flex flex-wrap gap-2 pt-0.5">
              <a
                href={buildGoogleDirectionsUrl(item.nav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-white"
                style={{ background: 'var(--glacier-blue)' }}
              >
                <Icon name="directions" size={16} /> Directions
              </a>
              <a
                href={buildGoogleMapsUrl(item.nav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name="search" size={15} /> Maps
              </a>
              <button
                type="button"
                onClick={copyAddress}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Icon name={copied ? 'check' : 'copy'} size={15} /> {copied ? 'Copied' : 'Address'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
