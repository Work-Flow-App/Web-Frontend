import { formatStorageSize } from '../../../utils/formatStorageSize';
import { seatsInUse, type PlanUsageSummary } from '../../../utils/planUsage';

export type WarningKind = 'jobs' | 'seats' | 'storage';
/** near: the backend's warning threshold is reached; at: used equals the limit; over: used is above it */
export type WarningLevel = 'near' | 'at' | 'over';

export interface UsageWarning {
  kind: WarningKind;
  level: WarningLevel;
  /** e.g. "10 of 10 jobs this month" */
  summary: string;
  pct: number;
}

const levelFor = (used: number, limit: number): WarningLevel => (used > limit ? 'over' : used === limit ? 'at' : 'near');

const clampPct = (used: number, limit: number): number =>
  limit > 0 ? Math.min(100, Math.max(0, Math.round((used / limit) * 100))) : 0;

export const buildUsageWarnings = (usage: PlanUsageSummary | null | undefined): UsageWarning[] => {
  if (!usage) return [];
  const warnings: UsageWarning[] = [];

  if (usage.jobsLimit && (usage.jobsWarningThresholdReached || (usage.jobsUsedThisMonth ?? 0) >= usage.jobsLimit)) {
    const used = usage.jobsUsedThisMonth ?? 0;
    warnings.push({
      kind: 'jobs',
      level: levelFor(used, usage.jobsLimit),
      summary: `${used} of ${usage.jobsLimit} jobs this month`,
      pct: clampPct(used, usage.jobsLimit),
    });
  }
  if (usage.seatsLimit && (usage.seatsWarningThresholdReached || seatsInUse(usage) >= usage.seatsLimit)) {
    const used = seatsInUse(usage);
    warnings.push({
      kind: 'seats',
      level: levelFor(used, usage.seatsLimit),
      summary: `${used} of ${usage.seatsLimit} team seats`,
      pct: clampPct(used, usage.seatsLimit),
    });
  }
  if (
    usage.storageLimitBytes &&
    (usage.storageWarningThresholdReached || (usage.storageUsedBytes ?? 0) >= usage.storageLimitBytes)
  ) {
    const used = usage.storageUsedBytes ?? 0;
    warnings.push({
      kind: 'storage',
      level: levelFor(used, usage.storageLimitBytes),
      summary: `${formatStorageSize(used)} of ${formatStorageSize(usage.storageLimitBytes)} storage`,
      pct: clampPct(used, usage.storageLimitBytes),
    });
  }
  return warnings;
};

const SINGLE_TITLES: Record<WarningKind, Record<WarningLevel, string>> = {
  jobs: {
    near: "You're close to this month's job limit",
    at: "You've reached this month's job limit",
    over: "You're over this month's job limit",
  },
  seats: {
    near: "You're close to your team limit",
    at: "You've reached your team limit",
    over: "You're over your team limit",
  },
  storage: {
    near: "You're running low on storage",
    at: "Your storage is full",
    over: "You're over your storage limit",
  },
};

const SINGLE_HINTS: Record<WarningKind, Partial<Record<WarningLevel, string>>> = {
  jobs: { at: 'Upgrade to add more jobs this month.', over: 'Upgrade to add more jobs this month.' },
  seats: { at: 'Upgrade or buy an extra seat to add someone.', over: 'Upgrade or buy extra seats to cover your team.' },
  storage: { at: 'Upgrade or buy more storage to keep adding files.', over: 'Upgrade or buy more storage to keep adding files.' },
};

const worst = (warnings: UsageWarning[]): WarningLevel =>
  warnings.some((w) => w.level === 'over') ? 'over' : warnings.some((w) => w.level === 'at') ? 'at' : 'near';

/** Title and text for one banner that covers every warning. */
export const describeUsageWarnings = (warnings: UsageWarning[]): { title: string; message: string; level: WarningLevel } => {
  const level = worst(warnings);
  if (warnings.length === 1) {
    const [w] = warnings;
    const hint = SINGLE_HINTS[w.kind][w.level];
    return { level, title: SINGLE_TITLES[w.kind][w.level], message: hint ? `${w.summary} used. ${hint}` : `${w.summary} used.` };
  }
  const title =
    level === 'over' ? "You're over some plan limits" : level === 'at' ? "You've reached some plan limits" : "You're close to your plan limits";
  const parts = warnings.map((w) => w.summary);
  const list = parts.length === 2 ? parts.join(' and ') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return { level, title, message: `${list} used.` };
};

/**
 * Closing the banner hides it until something changes: a limit moves to another level, or a new
 * month starts for jobs, which are counted again each month.
 */
export const dismissKeyFor = (warnings: UsageWarning[], today = new Date()): string => {
  const month = `${today.getFullYear()}-${today.getMonth() + 1}`;
  const parts = warnings.map((w) => (w.kind === 'jobs' ? `jobs-${w.level}-${month}` : `${w.kind}-${w.level}`));
  return `workfloow:usage-warning-dismissed:${parts.join(',')}`;
};
