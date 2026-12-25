'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';

interface MotionShellProps {
  children: ReactNode;
}

/**
 * Global Framer Motion wrapper that enforces `prefers-reduced-motion` across the
 * entire PWA and provides crisp tab-switch transitions.
 */
export function MotionShell({ children }: MotionShellProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
      }
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
