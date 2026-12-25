'use client';

import type { LegId } from '@/types/trip';

interface RouteSchematicProps {
  activeLeg: LegId;
  onSelectLeg: (legId: LegId) => void;
}

const LEG_META: {
  id: LegId;
  label: string;
  local: string;
  days: string;
  x: number;
  y: number;
  accent: string;
}[] = [
  {
    id: 'taipei',
    label: 'Taipei',
    local: '台北',
    days: 'D1 · Mar 27',
    x: 56,
    y: 126,
    accent: '#D97706',
  },
  {
    id: 'furano',
    label: 'Furano',
    local: '富良野',
    days: 'D2–D6',
    x: 248,
    y: 44,
    accent: '#38BDF8',
  },
  {
    id: 'sapporo',
    label: 'Sapporo',
    local: '札幌',
    days: 'D7–D9',
    x: 158,
    y: 78,
    accent: '#94A3B8',
  },
  {
    id: 'taoyuan',
    label: 'Taoyuan',
    local: '桃園',
    days: 'D9–D10',
    x: 304,
    y: 126,
    accent: '#FACC15',
  },
];

export function RouteSchematic({ activeLeg, onSelectLeg }: RouteSchematicProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[var(--alpine-navy)] p-3.5 text-[var(--snow-white)] shadow-[0_10px_28px_rgba(11,25,44,0.22)]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sky-300/90">
            Route Schematic · 10 Days
          </p>
          <p className="text-xs font-semibold text-white/90">
            Taipei → Furano → Sapporo → Taoyuan
          </p>
        </div>
        <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80">
          Tap leg
        </span>
      </div>

      <svg
        viewBox="0 0 360 162"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Schematic route map from Taipei to Furano, Sapporo, and Taoyuan across Days 1 to 10"
      >
        <defs>
          <linearGradient id="sky-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#122642" />
            <stop offset="100%" stopColor="#0B192C" />
          </linearGradient>
          <linearGradient id="flight-arc" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id="return-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#FACC15" />
          </linearGradient>
        </defs>

        {/* Background panel & subtle alpine grid */}
        <rect x="0" y="0" width="360" height="162" rx="14" fill="url(#sky-bg)" />
        <path
          d="M 10 144 Q 90 132 170 142 T 350 136"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        <path
          d="M 10 38 Q 120 18 220 30 T 350 22"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />

        {/* Hokkaido subtle island silhouette */}
        <path
          d="M 122 86 L 146 56 L 194 34 L 246 22 L 292 38 L 280 68 L 236 86 L 178 96 L 134 102 Z"
          fill="rgba(56,189,248,0.09)"
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1"
        />
        <text
          x="208"
          y="22"
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          fill="rgba(186,230,253,0.65)"
          letterSpacing="1.2"
        >
          HOKKAIDO · JST (+1h)
        </text>

        {/* Flight 1: Taipei -> CTS / Furano (BR116) */}
        <path
          d="M 56 126 Q 112 36 248 44"
          fill="none"
          stroke="url(#flight-arc)"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <text
          x="105"
          y="56"
          fontSize="8.5"
          fontWeight="700"
          fill="#7DD3FC"
        >
          BR116 · D2
        </text>

        {/* Drive: Furano -> Sapporo (Delica 4WD) */}
        <path
          d="M 248 44 Q 204 54 158 78"
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <text
          x="212"
          y="76"
          textAnchor="middle"
          fontSize="8"
          fontWeight="600"
          fill="rgba(248,250,252,0.8)"
        >
          4WD · D7
        </text>

        {/* Flight 2: Sapporo CTS -> Taoyuan (BR115) */}
        <path
          d="M 158 78 Q 252 108 304 126"
          fill="none"
          stroke="url(#return-arc)"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <text
          x="248"
          y="107"
          fontSize="8.5"
          fontWeight="700"
          fill="#FDE047"
        >
          BR115 · D9
        </text>

        {/* Leg Nodes */}
        {LEG_META.map((leg) => {
          const isActive = leg.id === activeLeg;
          const labelBelow = leg.id === 'taipei' || leg.id === 'taoyuan';

          return (
            <g
              key={leg.id}
              onClick={() => onSelectLeg(leg.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Jump to ${leg.label} (${leg.days})`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectLeg(leg.id);
                }
              }}
            >
              {isActive && (
                <circle
                  cx={leg.x}
                  cy={leg.y}
                  r="14"
                  fill={leg.accent}
                  fillOpacity="0.24"
                />
              )}
              <circle
                cx={leg.x}
                cy={leg.y}
                r={isActive ? 7.5 : 5.5}
                fill={leg.accent}
                stroke="#0B192C"
                strokeWidth="2"
              />
              <text
                x={leg.x}
                y={labelBelow ? leg.y + 18 : leg.y - 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#F8FAFC"
              >
                {leg.label}
              </text>
              <text
                x={leg.x}
                y={labelBelow ? leg.y + 28 : leg.y - 2}
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="rgba(203,213,225,0.85)"
              >
                {leg.days}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Quick-jump leg chips for reliable thumb tapping */}
      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {LEG_META.map((leg) => {
          const isActive = leg.id === activeLeg;
          return (
            <button
              key={leg.id}
              type="button"
              onClick={() => onSelectLeg(leg.id)}
              className={`flex min-h-[38px] flex-col items-center justify-center rounded-xl border px-1 py-1 text-center transition-all active:scale-[0.96] ${
                isActive
                  ? 'border-white/30 bg-white/15 text-white'
                  : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="text-[11px] font-bold leading-tight">{leg.label}</span>
              <span className="tabular-nums text-[9px] font-medium text-white/65">
                {leg.days}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
