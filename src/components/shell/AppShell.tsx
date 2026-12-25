import type { ReactNode } from 'react';
import { BottomTabBar } from './BottomTabBar';
import { OfflineBadge } from './OfflineBadge';
import { ServiceWorkerRegistrar } from './ServiceWorkerRegistrar';
import { Icon } from '@/components/ui/Icon';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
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
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full text-white"
              style={{ background: 'var(--glacier-blue)' }}
            >
              <Icon name="snow" size={17} strokeWidth={2.2} />
            </span>
            <div className="leading-tight">
              <p className="text-[15px] font-semibold tracking-[-0.01em]">Powder &amp; Steam</p>
              <p className="text-[11px] text-[var(--ink-muted)]">27 Mar – 5 Apr 2027 · 10 days</p>
            </div>
          </div>
          <OfflineBadge />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-28 pt-3">{children}</main>

      <BottomTabBar />
      <ServiceWorkerRegistrar />
    </>
  );
}
