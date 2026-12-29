import { describe, expect, it } from 'vitest';
import { buildCells, buildPlanMeters, noJobsLeft, seatsInUse } from './planUsage';

describe('plan usage', () => {
  it('counts seats the way the backend does, not just active workers', () => {
    expect(seatsInUse({ activeWorkers: 2, seatsUsed: 3 })).toBe(3);
    expect(seatsInUse({ activeWorkers: 2 })).toBe(2);
    const [seats] = buildPlanMeters({ activeWorkers: 2, seatsUsed: 3, seatsLimit: 3, seatsWarningThresholdReached: true });
    expect(seats).toMatchObject({ note: 'Limit reached', level: 'full' });
  });

  it('knows when the month has no jobs left, and never says so while it isn’t sure', () => {
    expect([{ jobsUsedThisMonth: 10, jobsLimit: 10 }, { jobsUsedThisMonth: 9, jobsLimit: 10 }, { jobsUsedThisMonth: 4 }, undefined].map((usage) => noJobsLeft(usage))).toEqual([true, false, false, false]);
  });

  it('says what is left', () => {
    const [jobs] = buildPlanMeters({ jobsUsedThisMonth: 12, jobsLimit: 70 });
    expect(jobs).toMatchObject({ used: '12', limit: '70', note: '58 left this month', level: 'ok' });
  });

  it('says how far over the limit a company is', () => {
    const [seats] = buildPlanMeters({ seatsUsed: 5, seatsLimit: 3 });
    expect(seats).toMatchObject({ note: '2 over your limit', level: 'full' });
  });

  it('resets monthly limits on the 1st of the next month, and only those', () => {
    const usage = { jobsLimit: 70, seatsLimit: 3, documentsLimit: 500 };
    const resetsOn = (now: string) => buildPlanMeters(usage, new Date(now)).map((m) => m.resets);
    const text = (month: number) =>
      `Resets on ${new Date(2026, month, 1).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}`;
    expect(resetsOn('2026-12-22T08:00:00Z')).toEqual([text(0), undefined, text(0)]);
    expect(resetsOn('2026-01-31T23:59:59Z')).toEqual([text(1), undefined, text(1)]);
  });

  it('leaves out what the plan does not include', () => {
    expect(buildPlanMeters({ jobsLimit: 70, documentsUsedThisMonth: 3, documentsLimit: 0 }).map((m) => m.kind)).toEqual(['jobs']);
  });

  it('draws one mark per job', () => {
    const { fills, perCell } = buildCells(12, 70);
    expect(perCell).toBe(1);
    expect(fills).toHaveLength(70);
    expect(fills.filter((f) => f === 1)).toHaveLength(12);
  });

  it('draws storage in MB when the limit is under 1 GB', () => {
    const storageOf = (storageUsedBytes: number, storageLimitBytes: number) => buildPlanMeters({ storageUsedBytes, storageLimitBytes })[0];
    const free = storageOf(5_000_000, 250_000_000);
    expect(free).toMatchObject({ usedCount: 5, limitCount: 250, drawnIn: 'MB' });
    const { fills, perCell } = buildCells(free.usedCount, free.limitCount, 30);
    expect(perCell).toBe(10);
    expect(fills).toHaveLength(25);
    expect(fills.slice(0, 2)).toEqual([0.5, 0]);
    expect(storageOf(500_000_000, 1_000_000_000)).toMatchObject({ usedCount: 0.5, limitCount: 1, drawnIn: 'GB' });
  });

  it('part-fills a mark, shares marks for big limits, and never draws past the limit', () => {
    expect(buildCells(1.5, 3).fills).toEqual([1, 0.5, 0]);
    expect(buildCells(10, 500, 100)).toMatchObject({ perCell: 5 });
    expect(buildCells(10, 500, 100).fills).toHaveLength(100);
    expect(buildCells(5, 3).fills).toEqual([1, 1, 1]);
  });
});
