'use client';

import { useMemo, useState } from 'react';
import { BOOKINGS } from '@/data/bookings';
import { TRIP } from '@/data/trip';
import type { Booking, NavTarget } from '@/types/trip';
import { Icon, type IconName } from '@/components/ui/Icon';
import { BlockerChecklist } from './BlockerChecklist';
import { ShowToDeskSheet } from './ShowToDeskSheet';
import { Phrasebook } from './Phrasebook';
import { CurrencyConverter } from './CurrencyConverter';
import { ExpenseLedger } from './ExpenseLedger';
import { OfflineCard } from './OfflineCard';
import { PartnerSyncSheet } from '@/components/shell/PartnerSyncSheet';
import { downloadTripIcs } from '@/lib/ics';
import { buildGoogleDirectionsUrl, copyTextToClipboard } from '@/lib/maps';

const KIND_META: Record<Booking['kind'], { icon: IconName; bg: string; fg: string }> = {
  flight: { icon: 'plane', bg: 'rgba(26,115,232,0.12)', fg: '#1a73e8' },
  lodging: { icon: 'bed', bg: 'rgba(132,48,206,0.12)', fg: '#8430ce' },
  car: { icon: 'car', bg: 'rgba(24,128,56,0.12)', fg: '#188038' },
};

function BookingTile({ booking }: { booking: Booking }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const meta = KIND_META[booking.kind];
  const nav: NavTarget | undefined = booking.nav;

  const copyRef = async () => {
    const ok = await copyTextToClipboard(booking.refCode);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-[56px] w-full items-start gap-3 p-3.5 text-left"
      >
        <span
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ background: meta.bg, color: meta.fg }}
        >
          <Icon name={meta.icon} size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium leading-snug">{booking.title}</span>
          <span className="mt-0.5 block text-[12px] text-[var(--ink-muted)]">
            {booking.provider} · {booking.checkIn ?? booking.refCode}
          </span>
        </span>
        <Icon
          name="chevronRight"
          size={16}
          className={`mt-2 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
        />
      </button>

      {open && (
        <div className="space-y-2.5 px-3.5 pb-4 pl-[62px] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-1 text-[12px] font-semibold"
              style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
            >
              {booking.refCode}
            </span>
            <button
              type="button"
              onClick={copyRef}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-medium active:scale-95"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {(booking.checkIn || booking.checkOut) && (
            <div className="space-y-0.5 text-[12px] text-[var(--ink-muted)]">
              {booking.checkIn && <p>In · {booking.checkIn}</p>}
              {booking.checkOut && <p>Out · {booking.checkOut}</p>}
            </div>
          )}

          {booking.specs && booking.specs.length > 0 && (
            <ul className="space-y-1 text-[12px]">
              {booking.specs.map((spec) => (
                <li key={spec} className="flex gap-1.5">
                  <span className="text-[var(--ink-muted)]">•</span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          )}

          {booking.notes && booking.notes.length > 0 && (
            <div className="rounded-2xl bg-[var(--alpine-navy-soft)] px-3 py-2 text-[12px] text-[var(--ink-muted)]">
              {booking.notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          )}

          {nav && (
            <a
              href={buildGoogleDirectionsUrl(nav)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-white active:opacity-90"
              style={{ background: 'var(--glacier-blue)' }}
            >
              <Icon name="directions" size={15} /> Directions
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function VaultView() {
  const [deskOpen, setDeskOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<'none' | 'fx' | 'ledger'>('none');

  const grouped = useMemo(
    () => ({
      flight: BOOKINGS.filter((b) => b.kind === 'flight'),
      lodging: BOOKINGS.filter((b) => b.kind === 'lodging'),
      car: BOOKINGS.filter((b) => b.kind === 'car'),
    }),
    [],
  );

  const toggleTool = (tool: 'fx' | 'ledger') => {
    setActiveTool((cur) => (cur === tool ? 'none' : tool));
  };

  return (
    <div className="view-enter space-y-5">
      <div className="px-1">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">Vault</h1>
        <p className="text-[13px] text-[var(--ink-muted)]">Bookings, expenses, phrasebook &amp; offline tools.</p>
      </div>

      {/* Primary actions */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setDeskOpen(true)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-white active:opacity-90"
          style={{ background: 'var(--glacier-blue)' }}
        >
          <Icon name="copy" size={18} /> Show to Desk
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => toggleTool('ledger')}
            aria-pressed={activeTool === 'ledger'}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-[13px] font-semibold active:scale-[0.98]"
            style={
              activeTool === 'ledger'
                ? { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)', borderColor: 'transparent' }
                : { borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--ink-primary)' }
            }
          >
            <Icon name="list" size={18} className="text-[var(--glacier-blue)]" />
            Expenses
          </button>
          <button
            type="button"
            onClick={() => toggleTool('fx')}
            aria-pressed={activeTool === 'fx'}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-[13px] font-semibold active:scale-[0.98]"
            style={
              activeTool === 'fx'
                ? { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)', borderColor: 'transparent' }
                : { borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)', color: 'var(--ink-primary)' }
            }
          >
            <Icon name="currency" size={18} className="text-[var(--glacier-blue)]" />
            Live FX
          </button>
          <button
            type="button"
            onClick={() => downloadTripIcs()}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-[13px] font-semibold active:scale-[0.98]"
          >
            <Icon name="calendar" size={18} className="text-[var(--glacier-blue)]" />
            Add to Calendar
          </button>
          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-[13px] font-semibold active:scale-[0.98]"
          >
            <Icon name="sync" size={18} className="text-[var(--glacier-blue)]" />
            Partner Sync
          </button>
        </div>
      </div>

      {activeTool === 'ledger' && <ExpenseLedger />}
      {activeTool === 'fx' && <CurrencyConverter />}

      {/* Bookings */}
      {(['flight', 'lodging', 'car'] as const).map((kind) =>
        grouped[kind].length > 0 ? (
          <section key={kind}>
            <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {kind === 'flight' ? 'Flights' : kind === 'lodging' ? 'Stays' : 'Car'} · {grouped[kind].length}
            </h2>
            <div className="space-y-2">
              {grouped[kind].map((booking) => (
                <BookingTile key={booking.id} booking={booking} />
              ))}
            </div>
          </section>
        ) : null,
      )}

      {/* Checklists */}
      <details className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--onsen-amber-soft)', color: 'var(--onsen-amber)' }}
          >
            <Icon name="check" size={18} />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-medium">Before you go</p>
            <p className="text-[12px] text-[var(--ink-muted)]">Critical prep, pre-booking &amp; packing</p>
          </div>
          <Icon name="chevronRight" size={16} className="text-[var(--ink-muted)]" />
        </summary>
        <div className="border-t border-[var(--border-subtle)] p-2">
          <BlockerChecklist onCopied={() => {}} />
        </div>
      </details>

      <Phrasebook />

      {/* Emergency */}
      <section>
        <h2 className="mb-1.5 px-1 text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Emergency numbers
        </h2>
        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {TRIP.emergencyContacts.map((contact) => (
            <a
              key={`${contact.region}-${contact.label}`}
              href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
              className="flex min-h-[52px] items-center gap-3 px-4 py-3 active:bg-[var(--alpine-navy-soft)]"
            >
              <Icon name="phone" size={16} className="shrink-0 text-[var(--cutoff-vermilion)]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{contact.label}</span>
                <span className="block truncate text-[11px] text-[var(--ink-muted)]">
                  {contact.note ?? contact.region}
                </span>
              </span>
              <span className="shrink-0 text-[13px] font-semibold tabular-nums">{contact.phone}</span>
            </a>
          ))}
        </div>
      </section>

      <OfflineCard />

      <ShowToDeskSheet open={deskOpen} onClose={() => setDeskOpen(false)} />
      <PartnerSyncSheet open={syncOpen} onClose={() => setSyncOpen(false)} />
    </div>
  );
}
