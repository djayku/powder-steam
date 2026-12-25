'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { TRIP } from '@/data/trip';
import { BottomTabBar } from './BottomTabBar';
import { OfflineBadge } from './OfflineBadge';
import { ServiceWorkerRegistrar } from './ServiceWorkerRegistrar';
import { AddToHomeScreenHint } from './AddToHomeScreenHint';
import { SearchSheet } from './SearchSheet';
import { Icon } from '@/components/ui/Icon';

interface AppShellProps {
  children: ReactNode;
}

function shortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

const TOTAL_DAYS = Math.round(
  (new Date(`${TRIP.endDate}T00:00:00Z`).getTime() - new Date(`${TRIP.startDate}T00:00:00Z`).getTime()) / 86400000,
);

export function AppShell({ children }: AppShellProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header
        className="pt-safe px-safe sticky top-0 z-30 border-b border-[var(--border-subtle)]"
        style={{
          background: 'var(--bg-elevated)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-white"
              style={{ background: 'var(--glacier-blue)' }}
            >
              <Icon name="snow" size={17} strokeWidth={2.2} />
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold tracking-[-0.01em]">Powder &amp; Steam</p>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {shortDate(TRIP.startDate)} – {shortDate(TRIP.endDate)} · {TOTAL_DAYS} days
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <OfflineBadge />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search trip"
              className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors active:bg-[var(--alpine-navy-soft)]"
            >
              <Icon name="search" size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-3">
        <AddToHomeScreenHint />
        {children}
      </main>

      <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} />
      <BottomTabBar />
      <ServiceWorkerRegistrar />
    </>
  );
}
