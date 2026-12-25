'use client';

import { useCallback, useState } from 'react';
import { copyTextToClipboard } from '@/lib/maps';

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  onCopied?: (value: string) => void;
  size?: 'sm' | 'md';
  variant?: 'pill' | 'chip' | 'mono';
  className?: string;
}

export function CopyButton({
  value,
  label,
  copiedLabel = 'Copied',
  onCopied,
  size = 'sm',
  variant = 'pill',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        setCopied(true);
        onCopied?.(value);
        window.setTimeout(() => setCopied(false), 1800);
      }
    });
  }, [value, onCopied]);

  const sizeClass =
    size === 'md'
      ? 'min-h-[44px] px-3.5 py-2 text-xs'
      : 'min-h-[34px] px-2.5 py-1.5 text-[11px]';

  const variantClass =
    variant === 'mono'
      ? 'font-mono bg-[var(--bg-canvas)] border-[var(--border-strong)] text-[var(--ink-primary)] hover:border-[var(--glacier-blue)]'
      : variant === 'chip'
        ? 'bg-[var(--glacier-blue-soft)] border-[var(--glacier-blue)]/25 text-[var(--glacier-blue)] hover:bg-[var(--glacier-blue)]/15'
        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label ?? value}`}
      className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold tracking-tight transition-all active:scale-[0.97] ${sizeClass} ${variantClass} ${
        copied ? '!border-emerald-500/40 !bg-emerald-500/12 !text-emerald-700 dark:!text-emerald-300' : ''
      } ${className}`}
    >
      {copied ? (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
      <span className="truncate">{copied ? copiedLabel : (label ?? value)}</span>
    </button>
  );
}
