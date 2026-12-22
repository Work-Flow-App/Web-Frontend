import { describe, expect, it } from 'vitest';
import { buildUsageWarnings, describeUsageWarnings } from './usageWarnings';

describe('usage warnings', () => {
  it('says the limit is reached at 10 of 10 jobs', () => {
    const w = buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 10, jobsWarningThresholdReached: true });
    expect(describeUsageWarnings(w).title).toBe("You've reached this month's job limit");
  });

  it('says over the limit at 2 of 1 seats', () => {
    const w = buildUsageWarnings({ seatsLimit: 1, activeWorkers: 2, seatsWarningThresholdReached: true });
    expect(describeUsageWarnings(w).title).toBe("You're over your team limit");
  });

  it('counts office staff and pending invites, as the backend does', () => {
    const w = buildUsageWarnings({ seatsLimit: 3, activeWorkers: 2, seatsUsed: 3, seatsWarningThresholdReached: true });
    expect(describeUsageWarnings(w).title).toBe("You've reached your team limit");
  });

  it('still says close when only near the limit', () => {
    const w = buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 8, jobsWarningThresholdReached: true });
    expect(describeUsageWarnings(w).title).toBe("You're close to this month's job limit");
  });

  it('combines several limits into one message', () => {
    const w = buildUsageWarnings({
      jobsLimit: 10,
      jobsUsedThisMonth: 10,
      jobsWarningThresholdReached: true,
      seatsLimit: 3,
      activeWorkers: 2,
      seatsWarningThresholdReached: true,
    });
    const d = describeUsageWarnings(w);
    expect(d.title).toBe("You've reached some plan limits");
    expect(d.message).toBe('10 of 10 jobs this month and 2 of 3 team seats used.');
  });

  it('shows nothing when no limit is near', () => {
    expect(buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 2 })).toEqual([]);
  });
});
