'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SCHEDULE } from '@/data/schedule';
import { BOOKINGS } from '@/data/bookings';
import type { Booking, NavTarget, ScheduleCategory } from '@/types/trip';
import { Icon } from '@/components/ui/Icon';
import { categoryMeta } from '@/lib/photos';
import { buildGoogleDirectionsUrl } from '@/lib/maps';

interface SearchSheetProps {
  open: boolean;
  onClose: () => void;
}

interface StopHit {
  kind: 'stop';
  key: string;
  dayIndex: number;
  dayNumber: number;
  date: string;
  startTime: string;
  title: string;
  subtitle?: string;
  category: ScheduleCategory;
  nav?: NavTarget;
  haystack: string;
}

interface BookingHit {
  kind: 'booking';
  key: string;
  booking: Booking;
  haystack: string;
}

type Hit = StopHit | BookingHit;

export function SearchSheet({ open, onClose }: SearchSheetProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setExpanded(null);
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const stops = useMemo<StopHit[]>(
    () =>
      SCHEDULE.flatMap((day, dayIndex) =>
        day.items.map((item) => ({
          kind: 'stop' as const,
          key: `stop-${day.date}-${item.id}`,
          dayIndex,
          dayNumber: day.dayNumber,
          date: day.date,
          startTime: item.startTime,
          title: item.title,
          subtitle: item.subtitle,
          category: item.category,
          nav: item.nav,
          haystack: [
            item.title,
            item.subtitle ?? '',
            item.startTime,
            item.category,
            day.headline,
            `day ${day.dayNumber}`,
            item.nav?.queryEn ?? '',
            item.nav?.nameLocal ?? '',
            item.nav?.addressLocal ?? '',
            item.cutoff?.label ?? '',
          ]
            .join(' ')
            .toLowerCase(),
        })),
      ),
    [],
  );

  const bookingHits = useMemo<BookingHit[]>(
    () =>
      BOOKINGS.map((booking) => ({
        kind: 'booking' as const,
        key: `booking-${booking.id}`,
        booking,
        haystack: [
          booking.title,
          booking.localName ?? '',
          booking.provider,
          booking.refCode,
          booking.checkIn ?? '',
          booking.checkOut ?? '',
          ...(booking.specs ?? []),
          ...(booking.notes ?? []),
          booking.nav?.nameLocal ?? '',
          booking.nav?.addressLocal ?? '',
        ]
          .join(' ')
          .toLowerCase(),
      })),
    [],
  );

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const stopResults = q ? stops.filter((s) => s.haystack.includes(q)).slice(0, 12) : [];
  const bookingResults = q ? bookingHits.filter((b) => b.haystack.includes(q)).slice(0, 6) : [];
  const results: Hit[] = [...bookingResults, ...stopResults];
  const empty = q.length > 0 && results.length === 0;

  const openDay = (dayIndex: number) => {
    window.localStorage.setItem('pending-day', String(dayIndex));
    onClose();
    router.push('/schedule');
  };

  const openVault = () => {
    onClose();
    router.push('/vault');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-black/45 px-3 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search trip"
      onClick={onClose}
    >
      <div
        className="mt-[calc(var(--sat)+10px)] flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search bar */}
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
          <Icon name="search" size={19} className="shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="search"
            inputMode="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpanded(null);
            }}
            placeholder="Search stops, hotels, refs…"
            aria-label="Search trip"
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--ink-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--ink-secondary)] active:bg-[var(--alpine-navy-soft)]"
          >
            <Icon name="x" size={19} />
          </button>
        </div>

        {/* Results */}
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {!q && (
            <div className="px-3 py-6 text-center">
              <p className="text-[13px] text-[var(--ink-muted)]">
                Try “Blue Pond”, “ramen”, “hotel”, “BR116”, “North Peak”.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {['Blue Pond', 'onsen', 'flight', 'hotel'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="h-9 rounded-full border border-[var(--border-strong)] px-3.5 text-[12px] font-medium text-[var(--ink-secondary)]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {bookingResults.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Bookings
            </p>
          )}
          {bookingResults.map((hit) => {
            const b = hit.booking;
            const isOpen = expanded === hit.key;
            return (
              <div key={hit.key} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : hit.key)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left active:bg-[var(--alpine-navy-soft)]"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
                  >
                    <Icon name="suitcase" size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{b.title}</span>
                    <span className="block truncate text-[12px] text-[var(--ink-muted)]">
                      {b.provider} · {b.refCode}
                    </span>
                  </span>
                  <Icon name={isOpen ? 'chevronLeft' : 'chevronRight'} size={15} className="shrink-0 text-[var(--ink-muted)]" />
                </button>
                {isOpen && (
                  <div className="mx-3 mb-2 rounded-2xl bg-[var(--bg-canvas)] p-3 text-[12px]">
                    {b.checkIn && (
                      <p>
                        <span className="text-[var(--ink-muted)]">In · </span>
                        {b.checkIn}
                      </p>
                    )}
                    {b.checkOut && (
                      <p className="mt-0.5">
                        <span className="text-[var(--ink-muted)]">Out · </span>
                        {b.checkOut}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={openVault}
                      className="mt-2.5 flex h-10 w-full items-center justify-center rounded-full text-[13px] font-semibold"
                      style={{ background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }}
                    >
                      Open in Vault
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {stopResults.length > 0 && (
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Stops
            </p>
          )}
          {stopResults.map((hit) => {
            const meta = categoryMeta(hit.category);
            const isOpen = expanded === hit.key;
            return (
              <div key={hit.key}>
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : hit.key)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left active:bg-[var(--alpine-navy-soft)]"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ background: meta.bg, color: meta.fg }}
                  >
                    <Icon name={meta.icon} size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{hit.title}</span>
                    <span className="block truncate text-[12px] text-[var(--ink-muted)]">
                      Day {hit.dayNumber} · {hit.startTime} · {hit.date.slice(5).replace('-', '/')}
                    </span>
                  </span>
                  <Icon name={isOpen ? 'chevronLeft' : 'chevronRight'} size={15} className="shrink-0 text-[var(--ink-muted)]" />
                </button>
                {isOpen && (
                  <div className="mx-3 mb-2 rounded-2xl bg-[var(--bg-canvas)] p-3">
                    {hit.subtitle && (
                      <p className="text-[12px] leading-snug text-[var(--ink-secondary)]">{hit.subtitle}</p>
                    )}
                    {hit.nav && (
                      <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
                        {hit.nav.nameLocal} · {hit.nav.addressLocal}
                      </p>
                    )}
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openDay(hit.dayIndex)}
                        className="flex h-10 flex-1 items-center justify-center rounded-full border text-[13px] font-semibold"
                        style={{ borderColor: 'var(--border-strong)' }}
                      >
                        Day {hit.dayNumber}
                      </button>
                      {hit.nav && (
                        <a
                          href={buildGoogleDirectionsUrl(hit.nav)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-white"
                          style={{ background: 'var(--glacier-blue)' }}
                        >
                          <Icon name="directions" size={15} /> Directions
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {empty && (
            <div className="px-3 py-8 text-center">
              <p className="text-[14px] font-medium">No matches</p>
              <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
                Try an English or Japanese name, a day number, or a booking ref.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
