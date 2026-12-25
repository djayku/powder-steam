'use client';

import type { Booking } from '@/types/trip';
import { buildAppleMapsUrl, buildGoogleMapsUrl } from '@/lib/maps';
import { Badge } from '@/components/ui/Badge';
import { CopyButton } from '@/components/ui/CopyButton';

interface BookingCardProps {
  booking: Booking;
  onCopied: (message: string) => void;
}

export function BookingCard({ booking, onCopied }: BookingCardProps) {
  const isCancel = booking.status === 'to-cancel';
  const isAmend = booking.status === 'amend-needed';
  const isBr115 = booking.id === 'flight-br115';
  const isDelica = booking.id === 'car-bekobe-delica';

  const copyableRef = booking.refCode.replace(/\s*·\s*TBD PNR$/i, '').trim();
  const isTbdRef = copyableRef === 'TBD';

  return (
    <article
      id={booking.id}
      className={`scroll-mt-16 overflow-hidden rounded-2xl border bg-[var(--bg-surface)] transition-colors ${
        isCancel
          ? 'border-[var(--cutoff-vermilion)]/55 shadow-[0_2px_12px_rgba(220,38,38,0.12)]'
          : isAmend || isBr115
            ? 'border-[var(--onsen-amber)]/45 shadow-[0_2px_10px_rgba(217,119,6,0.08)]'
            : 'border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(11,25,44,0.04)]'
      }`}
    >
      {/* Top warning banner for FAV LUX cancellation */}
      {isCancel && (
        <div className="flex items-center justify-between bg-[var(--cutoff-vermilion)] px-4 py-2 text-white">
          <span className="text-[11px] font-extrabold tracking-wider uppercase">
            TO CANCEL BY MAR 1, 2027
          </span>
          <span className="text-[11px] font-semibold text-white/90">
            Do not navigate
          </span>
        </div>
      )}

      {/* Top hard-cutoff banner for BR115 T-45 */}
      {isBr115 && (
        <div className="flex items-center justify-between bg-[var(--cutoff-vermilion)] px-4 py-2 text-white">
          <span className="text-[11px] font-extrabold tracking-wider uppercase">
            T-45 / 15:15 JST Hard Check-In Cutoff
          </span>
          <span className="tabular-nums text-[11px] font-bold text-white/95">
            Dep 16:15
          </span>
        </div>
      )}

      {/* Top action banner for Delica car rental */}
      {isDelica && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--alpine-navy)] px-4 py-2.5 text-white">
          <span className="text-[11px] font-extrabold tracking-wider text-[var(--warm-yellow)] uppercase">
            Delica 4WD · Guardrails
          </span>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
            <span className="tabular-nums rounded-md bg-white/15 px-2 py-0.5">
              1,875 mm height
            </span>
            <span className="tabular-nums rounded-md bg-amber-500/30 px-2 py-0.5 text-amber-200">
              2.05 m garage · NO roof box
            </span>
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                tone={
                  booking.kind === 'flight'
                    ? 'indigo'
                    : booking.kind === 'car'
                      ? 'slate'
                      : 'emerald'
                }
              >
                {booking.provider}
              </Badge>

              {isCancel ? (
                <Badge tone="vermilion">TO CANCEL BY MAR 1</Badge>
              ) : isAmend ? (
                <Badge tone="amber">Amend Drop-Off → 13:30</Badge>
              ) : (
                <Badge tone="emerald">Confirmed</Badge>
              )}

              {booking.kind === 'flight' && !isBr115 && (
                <Badge tone="neutral">T-45 Check-In</Badge>
              )}
            </div>

            <h3
              className={`mt-2 text-base font-bold leading-snug tracking-tight ${
                isCancel
                  ? 'text-[var(--ink-muted)] line-through decoration-[var(--cutoff-vermilion)]/70'
                  : 'text-[var(--ink-primary)]'
              }`}
            >
              {booking.title}
            </h3>

            {booking.localName && (
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                {booking.localName}
              </p>
            )}
          </div>
        </div>

        {/* Locator / Confirmation Tap-to-Copy Box */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
              Confirmation / Ref
            </div>
            <div className="tabular-nums truncate font-mono text-sm font-bold text-[var(--ink-primary)]">
              {booking.refCode}
            </div>
          </div>
          {!isTbdRef ? (
            <CopyButton
              value={copyableRef}
              label="Copy"
              copiedLabel="Copied"
              variant="chip"
              size="sm"
              onCopied={(v) => onCopied(`Copied ${v}`)}
            />
          ) : (
            <Badge tone="yellow">Add Ref</Badge>
          )}
        </div>

        {/* Check-in / Check-out or Flight Times */}
        {(booking.checkIn || booking.checkOut) && (
          <div className="mt-3 space-y-1 text-xs">
            {booking.checkIn && (
              <div className="flex items-baseline gap-2">
                <span className="w-14 shrink-0 text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                  {booking.kind === 'flight'
                    ? 'Depart'
                    : booking.kind === 'car'
                      ? 'Pick-Up'
                      : 'Check-In'}
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    isCancel
                      ? 'text-[var(--cutoff-vermilion)]'
                      : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {booking.checkIn}
                </span>
              </div>
            )}
            {booking.checkOut && (
              <div className="flex items-baseline gap-2">
                <span className="w-14 shrink-0 text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                  {booking.kind === 'flight'
                    ? 'Arrive'
                    : booking.kind === 'car'
                      ? 'Return'
                      : 'Check-Out'}
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    isDelica
                      ? 'text-[var(--cutoff-vermilion)]'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {booking.checkOut}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Delica key numeric callout grid */}
        {isDelica && (
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-center">
              <div className="text-[10px] font-semibold text-[var(--ink-muted)]">
                Delica Height
              </div>
              <div className="tabular-nums mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                1,875 mm
              </div>
            </div>
            <div className="rounded-xl border border-[var(--onsen-amber)]/35 bg-[var(--onsen-amber-soft)] p-2 text-center">
              <div className="text-[10px] font-semibold text-[var(--onsen-amber)]">
                Garage Limit
              </div>
              <div className="tabular-nums mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                2.05 m Max
              </div>
            </div>
            <div className="rounded-xl border border-[var(--cutoff-vermilion)]/35 bg-[var(--cutoff-vermilion-soft)] p-2 text-center">
              <div className="text-[10px] font-semibold text-[var(--cutoff-vermilion)]">
                CTS Return
              </div>
              <div className="tabular-nums mt-0.5 text-xs font-extrabold text-[var(--ink-primary)]">
                13:30 / 14:00
              </div>
            </div>
          </div>
        )}

        {/* Specs list */}
        {booking.specs && booking.specs.length > 0 && (
          <ul className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-xs text-[var(--ink-secondary)]">
            {booking.specs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--glacier-blue)]" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Notes */}
        {booking.notes && booking.notes.length > 0 && (
          <div className="mt-2.5 space-y-1 text-[11px] leading-relaxed text-[var(--ink-muted)]">
            {booking.notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        )}

        {/* Nav & Local Address actions (omitted for TO CANCEL booking to prevent accidental navigation) */}
        {booking.nav && !isCancel && (
          <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="text-xs font-medium text-[var(--ink-secondary)]">
              {booking.nav.addressLocal}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href={buildAppleMapsUrl(booking.nav)}
                className="inline-flex min-h-[36px] items-center rounded-xl bg-[var(--glacier-blue-soft)] px-3 text-xs font-bold text-[var(--glacier-blue)] active:scale-[0.97]"
              >
                Apple Maps
              </a>
              <a
                href={buildGoogleMapsUrl(booking.nav)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[36px] items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--ink-secondary)] active:scale-[0.97]"
              >
                Google Maps
              </a>
              <CopyButton
                value={booking.nav.addressLocal}
                label="Copy Address"
                onCopied={() => onCopied(`Copied ${booking.title} address`)}
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
