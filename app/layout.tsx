import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import './globals.css';

const ICON_BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Operation: Powder & Steam',
  description:
    'Family travel companion for Taipei, Furano, Sapporo & Taoyuan (Mar 27 – Apr 5, 2027).',
  applicationName: 'Powder & Steam',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  appleWebApp: {
    capable: true,
    title: 'Powder & Steam',
    statusBarStyle: 'black-translucent',
  },
  other: {
    'apple-mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: `${ICON_BASE}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${ICON_BASE}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: `${ICON_BASE}/icons/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    ],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0B192C' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
