'use client';

import { TRIP } from '@/data/trip';
import { Badge } from '@/components/ui/Badge';
import { CopyButton } from '@/components/ui/CopyButton';

interface EmergencyRowProps {
  onCopied: (message: string) => void;
}

export function EmergencyRow({ onCopied }: EmergencyRowProps) {
  return (
    <section aria-label="Emergency and quick info" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
          Emergency &amp; Quick Info
        </h2>
        <span className="text-[11px] font-medium text-[var(--ink-muted)]">
          Tap to call or copy
        </span>
      </div>

      {/* Quick Trip Guardrails Row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--ink-muted)] uppercase">
            Timezones
          </div>
          <div className="tabular-nums mt-1 text-xs font-extrabold text-[var(--ink-primary)]">
            HK/TW +8
          </div>
          <div className="tabular-nums text-[11px] font-semibold text-[var(--glacier-blue)]">
            JP +9 (+1h)
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--ink-muted)] uppercase">
            Delica Fit
          </div>
          <div className="tabular-nums mt-1 text-xs font-extrabold text-[var(--ink-primary)]">
            1,875 mm
          </div>
          <div className="text-[11px] font-semibold text-[var(--onsen-amber)]">
            Max 2.05 m
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="text-[10px] font-bold text-[var(--ink-muted)] uppercase">
            Party
          </div>
          <div className="tabular-nums mt-1 text-xs font-extrabold text-[var(--ink-primary)]">
            5 Travelers
          </div>
          <div className="tabular-nums text-[11px] font-semibold text-[var(--ink-muted)]">
            2A · Kids 11/8/6
          </div>
        </div>
      </div>

      {/* Horizontal / Stacked Emergency Contacts */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {TRIP.emergencyContacts.map((contact) => {
          const callable = contact.phone !== 'TBD';
          const regionTone =
            contact.region === 'JP'
              ? 'glacier'
              : contact.region === 'TW'
                ? 'amber'
                : 'indigo';

          return (
            <div
              key={`${contact.region}-${contact.label}`}
              className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Badge tone={regionTone}>{contact.region}</Badge>
                  <span className="truncate text-xs font-bold text-[var(--ink-primary)]">
                    {contact.label}
                  </span>
                </div>
                {contact.note && (
                  <p className="mt-1 truncate text-[11px] text-[var(--ink-muted)]">
                    {contact.note}
                  </p>
                )}
              </div>

              {callable ? (
                <div className="flex shrink-0 items-center gap-1.5">
                  <a
                    href={`tel:${contact.phone.replace(/[^0-9+]/g, '')}`}
                    className="tabular-nums inline-flex min-h-[36px] items-center rounded-xl bg-[var(--cutoff-vermilion-soft)] px-2.5 text-xs font-extrabold text-[var(--cutoff-vermilion)] active:scale-[0.97]"
                  >
                    {contact.phone}
                  </a>
                  <CopyButton
                    value={contact.phone}
                    label="Copy"
                    onCopied={(v) => onCopied(`Copied ${contact.label}: ${v}`)}
                  />
                </div>
              ) : (
                <Badge tone="yellow">Add #</Badge>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
