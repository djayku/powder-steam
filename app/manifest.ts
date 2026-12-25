import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  const scope = `${BASE}/`;
  return {
    name: 'Operation: Powder & Steam',
    short_name: 'Powder & Steam',
    description:
      'Family travel companion for Taipei, Furano, Sapporo & Taoyuan (Mar 27 – Apr 5, 2027).',
    start_url: scope,
    scope,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FFFFFF',
    theme_color: '#FFFFFF',
    icons: [
      {
        src: `${BASE}/icons/apple-touch-icon.png`,
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${BASE}/icons/icon-192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${BASE}/icons/icon-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      { name: 'Today', short_name: 'Today', url: `${BASE}/` },
      { name: 'Schedule', short_name: 'Schedule', url: `${BASE}/schedule/` },
      { name: 'Map', short_name: 'Map', url: `${BASE}/map/` },
      { name: 'Vault', short_name: 'Vault', url: `${BASE}/vault/` },
    ],
  };
}
