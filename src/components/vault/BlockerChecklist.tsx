'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BLOCKERS, PACKING_LIST } from '@/data/blockers';
import type { PackingItem } from '@/types/trip';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { CopyButton } from '@/components/ui/CopyButton';
import { formatShortDate } from '@/lib/time';

type ChecklistTab = 'critical' | 'prebook' | 'packing';

const PACKING_CATEGORY_LABELS: Record<PackingItem['category'], string> = {
  documents: 'Documents & Money',
  'snow-gear': 'Snow & Ski Gear',
  'onsen-layers': 'Onsen & City Layers',
  kids: 'Kids Essentials',
  'car-tech': 'Car & Tech',
};

interface BlockerChecklistProps {
  onCopied: (message: string) => void;
}

export function BlockerChecklist({ onCopied }: BlockerChecklistProps) {
  const [activeTab, setActiveTab] = useState<ChecklistTab>('critical');
  const [completedBlockerIds, setCompletedBlockerIds] = useLocalStorage<string[]>(
    'completed-blockers',
    [],
  );
  const [checkedPackingIds, setCheckedPackingIds] = useLocalStorage<string[]>(
    'checked-packing',
    [],
  );

  const criticalItems = useMemo(
    () => BLOCKERS.filter((b) => b.group === 'critical'),
    [],
  );
  const prebookItems = useMemo(
    () => BLOCKERS.filter((b) => b.group === 'prebook'),
    [],
  );
  const prepItems = useMemo(
    () => BLOCKERS.filter((b) => b.group === 'prep'),
    [],
  );

  const blockerSet = useMemo(() => new Set(completedBlockerIds), [completedBlockerIds]);
  const packingSet = useMemo(() => new Set(checkedPackingIds), [checkedPackingIds]);

  const toggleBlocker = (id: string) => {
    setCompletedBlockerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const togglePacking = (id: string) => {
    setCheckedPackingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const criticalDone = criticalItems.filter((i) => blockerSet.has(i.id)).length;
  const prebookDone = prebookItems.filter((i) => blockerSet.has(i.id)).length;
  const prepDone = prepItems.filter((i) => blockerSet.has(i.id)).length;
  const packingDone = PACKING_LIST.filter((i) => packingSet.has(i.id)).length;

  const totalItems = BLOCKERS.length + PACKING_LIST.length;
  const totalDone = criticalDone + prebookDone + prepDone + packingDone;

  const criticalRemaining = criticalItems.length - criticalDone;

  const packingByCategory = useMemo(() => {
    const order: PackingItem['category'][] = [
      'documents',
      'snow-gear',
      'onsen-layers',
      'kids',
      'car-tech',
    ];
    return order.map((cat) => ({
      category: cat,
      label: PACKING_CATEGORY_LABELS[cat],
      items: PACKING_LIST.filter((p) => p.category === cat),
    }));
  }, []);

  return (
    <section aria-label="Pre-Trip Blockers and Packing" className="space-y-3">
      {/* Progress Summary Card */}
      <Card tone={criticalRemaining > 0 ? 'vermilion' : 'default'}>
        <div className="flex items-center gap-4">
          <ProgressRing
            completed={totalDone}
            total={totalItems}
            size={72}
            strokeWidth={6}
            accentColor={
              criticalRemaining > 0 ? 'var(--cutoff-vermilion)' : 'var(--glacier-blue)'
            }
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-base font-extrabold tracking-tight text-[var(--ink-primary)]">
                Pre-Trip Blockers
              </h2>
              {criticalRemaining > 0 ? (
                <Badge tone="vermilion">{criticalRemaining} Critical Left</Badge>
              ) : (
                <Badge tone="emerald">Critical Clear ✓</Badge>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Saved offline on this device. Clear Critical blockers before Mar 1, 2027.
            </p>
            <div className="tabular-nums mt-2 flex flex-wrap gap-3 text-[11px] font-semibold text-[var(--ink-muted)]">
              <span>Critical {criticalDone}/{criticalItems.length}</span>
              <span>Pre-book {prebookDone}/{prebookItems.length}</span>
              <span>
                Packing {prepDone + packingDone}/{prepItems.length + PACKING_LIST.length}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Group Tabs: Critical / Pre-book / Packing */}
      <SegmentedControl<ChecklistTab>
        layoutId="vault-checklist-tab"
        ariaLabel="Pre-trip checklist groups"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          {
            value: 'critical',
            label: 'Critical',
            count: criticalItems.length - criticalDone,
          },
          {
            value: 'prebook',
            label: 'Pre-book',
            count: prebookItems.length - prebookDone,
          },
          {
            value: 'packing',
            label: 'Packing',
            count:
              prepItems.length +
              PACKING_LIST.length -
              (prepDone + packingDone),
          },
        ]}
      />

      {/* Checklist Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="space-y-2.5"
      >
        {(activeTab === 'critical' || activeTab === 'prebook') &&
          (activeTab === 'critical' ? criticalItems : prebookItems).map((item) => {
            const checked = blockerSet.has(item.id);
            const rawRef = item.refCode?.replace(/^(Agoda|Trip\.com)\s+/i, '');

            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-[var(--bg-surface)] p-3.5 transition-all ${
                  checked
                    ? 'border-emerald-500/30 opacity-75'
                    : activeTab === 'critical'
                      ? 'border-[var(--cutoff-vermilion)]/35'
                      : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={item.title}
                    onClick={() => toggleBlocker(item.id)}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors ${
                      checked
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : activeTab === 'critical'
                          ? 'border-[var(--cutoff-vermilion)] bg-transparent'
                          : 'border-[var(--border-strong)] bg-transparent'
                    }`}
                  >
                    {checked && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleBlocker(item.id)}
                      className="w-full text-left"
                    >
                      <div
                        className={`text-sm font-bold leading-snug ${
                          checked
                            ? 'text-[var(--ink-muted)] line-through'
                            : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {item.title}
                      </div>
                    </button>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {item.dueDate && (
                        <Badge
                          tone={
                            checked
                              ? 'emerald'
                              : activeTab === 'critical'
                                ? 'vermilion'
                                : 'amber'
                          }
                        >
                          <span className="tabular-nums">
                            Due {formatShortDate(item.dueDate)}
                          </span>
                        </Badge>
                      )}
                      {item.costNote && <Badge tone="yellow">{item.costNote}</Badge>}
                      {item.refCode && rawRef && (
                        <CopyButton
                          value={rawRef}
                          label={item.refCode}
                          size="sm"
                          onCopied={(v) => onCopied(`Copied ${v}`)}
                        />
                      )}
                    </div>

                    {item.note && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

        {activeTab === 'packing' && (
          <div className="space-y-4">
            {/* Pre-Flight Prep sub-group */}
            <div className="space-y-2">
              <h3 className="px-1 text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                Pre-Flight Prep
              </h3>
              {prepItems.map((item) => {
                const checked = blockerSet.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleBlocker(item.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border bg-[var(--bg-surface)] p-3.5 text-left transition-all ${
                      checked
                        ? 'border-emerald-500/30 opacity-75'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                        checked
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {checked && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-bold leading-snug ${
                          checked
                            ? 'text-[var(--ink-muted)] line-through'
                            : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {item.title}
                      </div>
                      {item.note && (
                        <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Family Packing List by category */}
            {packingByCategory.map((group) => (
              <div key={group.category} className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                    {group.label}
                  </h3>
                  <span className="tabular-nums text-[11px] font-semibold text-[var(--ink-muted)]">
                    {group.items.filter((i) => packingSet.has(i.id)).length}/
                    {group.items.length}
                  </span>
                </div>
                <Card padded={false} className="divide-y divide-[var(--border-subtle)] overflow-hidden">
                  {group.items.map((item) => {
                    const checked = packingSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => togglePacking(item.id)}
                        className="flex min-h-[48px] w-full items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[var(--bg-canvas)]/50"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                            checked
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-[var(--border-strong)]'
                          }`}
                        >
                          {checked && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`text-sm font-semibold leading-snug ${
                                checked
                                  ? 'text-[var(--ink-muted)] line-through'
                                  : 'text-[var(--ink-primary)]'
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.quantity && (
                              <span className="tabular-nums shrink-0 text-[11px] font-bold text-[var(--ink-muted)]">
                                {item.quantity}
                              </span>
                            )}
                          </div>
                          {item.note && (
                            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </Card>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
