'use client';

import { motion } from 'framer-motion';

interface ProgressRingProps {
  completed: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  valueText?: string;
  sublabel?: string;
  accentColor?: string;
  onDark?: boolean;
}

export function ProgressRing({
  completed,
  total,
  size = 68,
  strokeWidth = 6,
  label,
  valueText,
  sublabel,
  accentColor = 'var(--glacier-blue)',
  onDark = false,
}: ProgressRingProps) {
  const safeTotal = Math.max(1, total);
  const ratio = Math.min(1, Math.max(0, completed / safeTotal));
  const percent = Math.round(ratio * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? `${completed} of ${total} completed`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={onDark ? 'rgba(255,255,255,0.18)' : 'var(--border-subtle)'}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={!valueText && ratio === 1 ? '#10b981' : accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`tabular-nums text-sm font-bold leading-none ${
            onDark ? 'text-white' : 'text-[var(--ink-primary)]'
          }`}
        >
          {valueText ?? `${percent}%`}
        </span>
        <span
          className={`tabular-nums mt-0.5 text-[10px] font-medium leading-none ${
            onDark ? 'text-white/75' : 'text-[var(--ink-muted)]'
          }`}
        >
          {sublabel ?? `${completed}/${total}`}
        </span>
      </div>
    </div>
  );
}
