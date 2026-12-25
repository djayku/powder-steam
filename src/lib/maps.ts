import type { NavTarget } from '@/types/trip';

/**
 * Universal Apple Maps directions URL (maps.apple.com/?daddr=...).
 * Works reliably in iOS Safari, iOS standalone PWA, and macOS.
 */
export function buildAppleDirectionsUrl(nav: NavTarget): string {
  const q = encodeURIComponent(nav.nameLocal || nav.queryEn);
  return `https://maps.apple.com/?daddr=${nav.lat},${nav.lng}&q=${q}`;
}

/**
 * Universal Google Maps turn-by-turn directions URL.
 */
export function buildGoogleDirectionsUrl(nav: NavTarget): string {
  const dest = encodeURIComponent(`${nav.lat},${nav.lng}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
}

/**
 * Native Apple Maps URL scheme for iOS standalone PWA (never use target="_blank").
 */
export function buildAppleMapsUrl(nav: NavTarget): string {
  const q = encodeURIComponent(nav.nameLocal || nav.queryEn);
  return `maps://?q=${q}&ll=${nav.lat},${nav.lng}`;
}

/**
 * Universal Google Maps search URL.
 */
export function buildGoogleMapsUrl(nav: NavTarget): string {
  const query = encodeURIComponent(`${nav.queryEn} ${nav.lat},${nav.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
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
