import type { ReactNode } from 'react';
import { AddToHomeScreenHint } from './AddToHomeScreenHint';
import { BottomTabBar } from './BottomTabBar';
import { MotionShell, PageTransition } from './MotionShell';
import { OfflineBadge } from './OfflineBadge';
import { ServiceWorkerRegistrar } from './ServiceWorkerRegistrar';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <MotionShell>
      <ServiceWorkerRegistrar />
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
        <header className="frosted-bar pt-safe px-safe sticky top-0 z-30 border-b border-[var(--border-subtle)]">
          <div className="mx-auto flex h-12 max-w-lg items-center justify-between gap-2 px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--warm-yellow)] ring-2 ring-[var(--alpine-navy)]/15 dark:ring-white/20"
                aria-hidden="true"
              />
              <span className="truncate text-sm font-semibold tracking-tight">
                Powder &amp; Steam
              </span>
            </div>
            <OfflineBadge />
          </div>
        </header>

        <main className="pb-tabbar-safe px-safe mx-auto w-full max-w-lg min-w-0 flex-1 px-4 pt-5">
          <AddToHomeScreenHint />
          <PageTransition>{children}</PageTransition>
        </main>

        <BottomTabBar />
      </div>
    </MotionShell>
  );
}
