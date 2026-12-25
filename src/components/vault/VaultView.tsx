'use client';

import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BOOKINGS } from '@/data/bookings';
import { Badge } from '@/components/ui/Badge';
import { BookingCard } from './BookingCard';
import { BlockerChecklist } from './BlockerChecklist';
import { EmergencyRow } from './EmergencyRow';
import { ShowToDeskSheet } from './ShowToDeskSheet';
import { CurrencyConverter } from './CurrencyConverter';
import { PartnerSyncSheet } from '@/components/shell/PartnerSyncSheet';
import { downloadTripIcs } from '@/lib/ics';

export function VaultView() {
  const [toast, setToast] = useState<string | null>(null);
  const [showDeskOpen, setShowDeskOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2000);
  }, []);

  const flights = useMemo(() => BOOKINGS.filter((b) => b.kind === 'flight'), []);
  const carRentals = useMemo(() => BOOKINGS.filter((b) => b.kind === 'car'), []);
  const stays = useMemo(() => BOOKINGS.filter((b) => b.kind === 'lodging'), []);

  return (
    <div className="space-y-7 pb-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="flex items-center gap-2">
          <Badge tone="emerald">Offline Vault</Badge>
          <Badge tone="neutral">Tap any locator to copy</Badge>
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
          Bookings &amp; Prep
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Flights, stays, Delica 4WD guardrails, and pre-trip blockers.
        </p>
      </motion.div>

      {/* Quick actions: Show to Desk · Calendar · Sync */}
      <section aria-label="Quick actions" className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setShowDeskOpen(true)}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[var(--alpine-navy)] bg-[var(--alpine-navy)] px-2 text-center text-[11px] font-extrabold text-[var(--warm-yellow)] active:scale-[0.97] dark:border-[var(--warm-yellow)]"
        >
          <span className="text-lg leading-none" aria-hidden="true">🪪</span>
          Show to Desk
        </button>
        <button
          type="button"
          onClick={() => {
            downloadTripIcs();
            showToast('Calendar file downloaded');
          }}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center text-[11px] font-extrabold text-[var(--ink-primary)] active:scale-[0.97]"
        >
          <span className="text-lg leading-none" aria-hidden="true">📅</span>
          Add to Calendar
        </button>
        <button
          type="button"
          onClick={() => setSyncOpen(true)}
          className="flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center text-[11px] font-extrabold text-[var(--ink-primary)] active:scale-[0.97]"
        >
          <span className="text-lg leading-none" aria-hidden="true">🔄</span>
          Partner Sync
        </button>
      </section>

      {/* Interactive Pre-Trip Blockers & Packing Checklist */}
      <BlockerChecklist onCopied={showToast} />

      {/* Car Rental: BE KOBE Delica 4WD */}
      <section aria-label="Car rental" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            Hokkaido Vehicle · 4WD
          </h2>
          <Badge tone="amber">1,875 mm · 2.05 m Max</Badge>
        </div>
        <div className="space-y-3">
          {carRentals.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCopied={showToast} />
          ))}
        </div>
      </section>

      {/* Flights: EVA Air */}
      <section aria-label="Flights" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            Flights · EVA Air (4 Legs)
          </h2>
          <Badge tone="vermilion">BR115 T-45 / 15:15</Badge>
        </div>
        <div className="space-y-3">
          {flights.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCopied={showToast} />
          ))}
        </div>
      </section>

      {/* Stays: 4 Active + 1 To Cancel */}
      <section aria-label="Stays" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            Stays · 4 Active + 1 Cancel
          </h2>
          <Badge tone="vermilion">FAV LUX by Mar 1</Badge>
        </div>
        <div className="space-y-3">
          {stays.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCopied={showToast} />
          ))}
        </div>
      </section>

      {/* Currency Converter */}
      <CurrencyConverter />

      {/* Emergency & Quick Info Row */}
      <EmergencyRow onCopied={showToast} />

      <ShowToDeskSheet
        open={showDeskOpen}
        onClose={() => setShowDeskOpen(false)}
        onCopied={showToast}
      />
      <PartnerSyncSheet
        open={syncOpen}
        onClose={() => setSyncOpen(false)}
        onToast={showToast}
      />

      {/* Floating Copy Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--alpine-navy)] px-4 py-2 text-xs font-semibold text-white shadow-xl dark:bg-white dark:text-[var(--alpine-navy)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
