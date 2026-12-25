import type { NavTarget } from '@/types/trip';

/**
 * Universal Google Maps turn-by-turn directions URL.
 */
export function buildGoogleDirectionsUrl(nav: NavTarget): string {
  const dest = encodeURIComponent(`${nav.lat},${nav.lng}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving`;
}

/**
 * Universal Google Maps search URL.
 */
export function buildGoogleMapsUrl(nav: NavTarget): string {
  const query = encodeURIComponent(`${nav.queryEn} ${nav.lat},${nav.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * Google Maps driving route through an ordered list of stops.
 * 1 stop → plain directions; 2 stops → origin/destination; 3+ → origin, waypoints, destination.
 */
export function buildGoogleRouteUrl(stops: NavTarget[], mode: 'driving' | 'walking' | 'transit' = 'driving'): string {
  if (stops.length === 0) return '';
  if (stops.length === 1) return buildGoogleDirectionsUrl(stops[0]!);
  const pt = (n: NavTarget) => `${n.lat},${n.lng}`;
  const first = stops[0]!;
  const last = stops[stops.length - 1]!;
  const waypoints = stops.slice(1, -1).map(pt).join('|');
  const wp = waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : '';
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pt(first))}&destination=${encodeURIComponent(
    pt(last),
  )}${wp}&travelmode=${mode}`;
}

/**
 * Clipboard copy helper with synchronous textarea fallback for iOS Safari.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for non-secure or restricted iOS gesture contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
