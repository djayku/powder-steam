'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui/Icon';

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: '/', label: 'Today', icon: 'sun' },
  { href: '/schedule', label: 'Schedule', icon: 'calendar' },
  { href: '/map', label: 'Map', icon: 'pin' },
  { href: '/vault', label: 'Vault', icon: 'suitcase' },
];

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="pb-safe px-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)]"
      style={{ background: 'var(--bg-elevated)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
    >
      <div
        className="mx-auto flex max-w-md items-center justify-around px-2"
        style={{ height: 'var(--tabbar-height)' }}
      >
        {TABS.map((tab) => {
          const active =
            tab.href === '/'
              ? pathname === '/'
              : tab.href === '/map'
                ? pathname.startsWith('/map') || pathname.startsWith('/drive')
                : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-0.5 py-1"
            >
              <span
                className="flex h-8 w-16 items-center justify-center rounded-full transition-colors"
                style={
                  active
                    ? { background: 'var(--glacier-blue-soft)', color: 'var(--glacier-blue)' }
                    : { color: 'var(--ink-muted)' }
                }
              >
                <Icon name={tab.icon} size={21} strokeWidth={active ? 2.1 : 1.7} />
              </span>
              <span
                className="text-[11px] leading-none"
                style={{
                  color: active ? 'var(--glacier-blue)' : 'var(--ink-muted)',
                  fontWeight: active ? 600 : 500,
                }}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
