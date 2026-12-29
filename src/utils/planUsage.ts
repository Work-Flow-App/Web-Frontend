import type { UsageSummaryResponse } from '../../workflow-api';
import { formatStorageSize } from './formatStorageSize';

const BYTES_PER_GB = 1_000_000_000;
const BYTES_PER_MB = 1_000_000;

export type StorageUnit = 'GB' | 'MB';

/** Sent by the backend but missing from the generated client. Drop once the client is regenerated. */
export interface PlanUsageSummary extends UsageSummaryResponse {
  /** Workers, office staff and pending invites (not the owner): what the backend checks the seat limit against. */
  seatsUsed?: number;
  documentsUsedThisMonth?: number;
  documentsLimit?: number;
  documentsWarningThresholdReached?: boolean;
}

/** Seats counted against the limit. Older backends only send activeWorkers. */
export const seatsInUse = (usage: PlanUsageSummary | null | undefined): number =>
  usage?.seatsUsed ?? usage?.activeWorkers ?? 0;

/** Every job of this month's plan is used, so the backend would refuse the next one. */
export const noJobsLeft = (usage: PlanUsageSummary | null | undefined): boolean => Boolean(usage?.jobsLimit) && (usage?.jobsUsedThisMonth ?? 0) >= (usage?.jobsLimit ?? 0);

export type MeterKind = 'jobs' | 'seats' | 'storage' | 'documents';
export type MeterLevel = 'ok' | 'near' | 'full';

export interface PlanMeter {
  kind: MeterKind;
  label: string;
  used: string;
  limit: string;
  /** What is left, in words, e.g. "58 left this month" */
  note: string;
  /** e.g. "Resets on January 1". Only for limits that start again each month. */
  resets?: string;
  /** The same amounts as plain numbers (storage in `drawnIn`), for drawing them. */
  usedCount: number;
  limitCount: number;
  /** Storage only: GB, or MB when the limit is under 1 GB. */
  drawnIn?: StorageUnit;
  level: MeterLevel;
}

interface CountMeter {
  kind: MeterKind;
  label: string;
  used: number;
  limit: number;
  warning?: boolean;
  monthly?: boolean;
  format?: (value: number) => string;
  /** Storage only: the unit it is drawn in. */
  drawnIn?: StorageUnit;
}

/**
 * The backend counts jobs and documents per calendar month in UTC, so the count starts again on the
 * 1st, whatever day the subscription renews. Worked out in UTC so the date is the same everywhere.
 */
const nextMonthlyReset = (now: Date): string =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

const toMeter = ({ kind, label, used, limit, warning, monthly, format = String, drawnIn }: CountMeter, now: Date): PlanMeter => {
  const unit = drawnIn === 'GB' ? BYTES_PER_GB : drawnIn === 'MB' ? BYTES_PER_MB : 1;
  const left = limit - used;
  const level: MeterLevel = left <= 0 ? 'full' : warning ? 'near' : 'ok';
  const note =
    left > 0 ? `${format(left)} left${monthly ? ' this month' : ''}` : left === 0 ? 'Limit reached' : `${format(-left)} over your limit`;
  return {
    kind,
    label,
    used: format(used),
    limit: format(limit),
    note,
    usedCount: used / unit,
    limitCount: limit / unit,
    drawnIn,
    level,
    resets: monthly ? `Resets on ${nextMonthlyReset(now)}` : undefined,
  };
};

/** The usage tiles on the billing page. A limit of 0 means the plan doesn't include it, so it is left out. */
export const buildPlanMeters = (usage: PlanUsageSummary | null | undefined, now = new Date()): PlanMeter[] => {
  if (!usage) return [];
  const meters: CountMeter[] = [
    {
      kind: 'jobs',
      label: 'Jobs this month',
      used: usage.jobsUsedThisMonth ?? 0,
      limit: usage.jobsLimit ?? 0,
      warning: usage.jobsWarningThresholdReached,
      monthly: true,
    },
    {
      kind: 'seats',
      label: 'Team seats',
      used: seatsInUse(usage),
      limit: usage.seatsLimit ?? 0,
      warning: usage.seatsWarningThresholdReached,
    },
    {
      kind: 'storage',
      label: 'Storage',
      used: usage.storageUsedBytes ?? 0,
      limit: usage.storageLimitBytes ?? 0,
      warning: usage.storageWarningThresholdReached,
      format: formatStorageSize,
      drawnIn: (usage.storageLimitBytes ?? 0) < BYTES_PER_GB ? 'MB' : 'GB',
    },
    {
      kind: 'documents',
      label: 'Estimates and invoices',
      used: usage.documentsUsedThisMonth ?? 0,
      limit: usage.documentsLimit ?? 0,
      warning: usage.documentsWarningThresholdReached,
      monthly: true,
    },
  ];
  return meters.filter((m) => m.limit > 0).map((m) => toMeter(m, now));
};

export interface UsageCells {
  /** How full each mark is, 0 to 1 */
  fills: number[];
  /** How much one mark stands for */
  perCell: number;
}

/** Splits a limit into marks to draw. Big limits share marks (5 each, 10 each) so they stay readable. */
export const buildCells = (used: number, limit: number, maxCells = 200): UsageCells => {
  const perCell = [1, 2, 5, 10, 20, 50, 100].find((size) => limit / size <= maxCells) ?? Math.ceil(limit / maxCells);
  const count = Math.max(0, Math.ceil(limit / perCell));
  const fills = Array.from({ length: count }, (_, i) => Math.min(1, Math.max(0, used / perCell - i)));
  return { fills, perCell };
};
