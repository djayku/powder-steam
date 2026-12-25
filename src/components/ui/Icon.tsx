import type { ReactNode, SVGProps } from 'react';

export type IconName =
  | 'sun'
  | 'calendar'
  | 'pin'
  | 'suitcase'
  | 'clock'
  | 'plane'
  | 'bed'
  | 'car'
  | 'snow'
  | 'waves'
  | 'food'
  | 'camera'
  | 'bag'
  | 'phone'
  | 'directions'
  | 'copy'
  | 'chevronRight'
  | 'chevronLeft'
  | 'x'
  | 'check'
  | 'alert'
  | 'sync'
  | 'currency'
  | 'sparkle'
  | 'info'
  | 'search'
  | 'lock'
  | 'cloud'
  | 'drop'
  | 'wind'
  | 'sunset'
  | 'locate'
  | 'play'
  | 'pause'
  | 'speaker'
  | 'list'
  | 'plus'
  | 'trash'
  | 'download'
  | 'route'
  | 'wifiOff';

const PATHS: Record<IconName, ReactNode> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  suitcase: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="2.5" />
      <path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M4 13.5h16" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  plane: (
    <path d="M10.5 13.5 3 11l1.5-1.5 6.5 1 4.5-4.5a1.8 1.8 0 0 1 2.5 2.5L13.5 13l1 6.5L13 21l-2.5-7.5z" />
  ),
  bed: (
    <>
      <path d="M3 7v12M3 13h18v6M21 13v-2a2 2 0 0 0-2-2h-8v4" />
      <path d="M7.5 11.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z" />
    </>
  ),
  car: (
    <>
      <path d="M4 16l1.5-5 2-4.5h9L19 11l1 5v3h-3v-2H7v2H4z" />
      <circle cx="7.5" cy="16" r="1" />
      <circle cx="16.5" cy="16" r="1" />
    </>
  ),
  snow: <path d="M12 2v20M3.4 7l17.2 10M20.6 7 3.4 17M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5" />,
  waves: <path d="M3 11.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 17.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />,
  food: <path d="M5 3v6a2 2 0 0 0 2 2v10M9 3v6M7 3v4M15 21v-8a4 4 0 0 1 0-8h1v16" />,
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),
  bag: (
    <>
      <path d="M6 8h12l1 12H5z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </>
  ),
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.4 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.9 2.2z" />,
  directions: <path d="M12 3l9 18-9-4-9 4z" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5 15V5.5A2.5 2.5 0 0 1 7.5 3H17" />
    </>
  ),
  chevronRight: <path d="M9 6l6 6-6 6" />,
  chevronLeft: <path d="M15 6l-6 6 6 6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="M5 13l4 4L19 7" />,
  alert: (
    <>
      <path d="M12 3l10 18H2z" />
      <path d="M12 9v5M12 17.2v.1" />
    </>
  ),
  sync: <path d="M4 12a8 8 0 0 1 13.7-5.7L21 9M21 4v5h-5M20 12a8 8 0 0 1-13.7 5.7L3 15M3 20v-5h5" />,
  currency: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.2h4a1.7 1.7 0 0 1 0 3.4h-4M9.5 12.6h4.5" />
    </>
  ),
  sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.8v.1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5 21 21" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  cloud: <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 8.6 4.7 4.7 0 0 1 17.5 18z" />,
  drop: <path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z" />,
  wind: <path d="M3 8h10a2.5 2.5 0 1 0-2.4-3M3 12h15a3 3 0 1 1-2.8 4M3 16h7" />,
  sunset: (
    <>
      <path d="M17 18a5 5 0 0 0-10 0M12 9V3M12 3l-3 3M12 3l3 3M2 18h20M5 21h14" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22" />
      <circle cx="12" cy="12" r="8" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  speaker: (
    <>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  list: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M10 3h4M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  download: <path d="M12 3v12M7 11l5 5 5-5M4 20h16" />,
  route: (
    <>
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8" />
    </>
  ),
  wifiOff: <path d="M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 3.6-2.2M12 20h.01M10.7 5.1A15 15 0 0 1 22 9M16.9 10.2A10 10 0 0 1 19 12.9" />,
};

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 22, strokeWidth = 1.8, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
