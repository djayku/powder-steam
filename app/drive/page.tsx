import { Suspense } from 'react';
import { DriveView } from '@/components/drive/DriveView';

export default function DrivePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 py-2">
          <div className="h-11 w-40 animate-pulse rounded-full bg-[var(--alpine-navy-soft)]" />
          <div className="h-56 animate-pulse rounded-[28px] bg-[var(--alpine-navy-soft)]" />
          <div className="h-24 animate-pulse rounded-3xl bg-[var(--alpine-navy-soft)]" />
        </div>
      }
    >
      <DriveView />
    </Suspense>
  );
}
