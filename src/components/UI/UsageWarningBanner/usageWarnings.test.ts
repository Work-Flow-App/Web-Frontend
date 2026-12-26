import { describe, expect, it } from 'vitest';
import { buildUsageWarnings, describeUsageWarnings, dismissKeyFor } from './usageWarnings';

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

  it('stays closed for a full team, but warns about jobs again in a new month', () => {
    const december = new Date(2026, 11, 22);
    const january = new Date(2027, 0, 5);
    const seats = buildUsageWarnings({ seatsLimit: 3, seatsUsed: 3 });
    const jobs = buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 10 });
    expect(dismissKeyFor(seats, january)).toBe(dismissKeyFor(seats, december));
    expect(dismissKeyFor(jobs, january)).not.toBe(dismissKeyFor(jobs, december));
  });

  it('shows again when a limit gets worse', () => {
    const near = buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 8, jobsWarningThresholdReached: true });
    const reached = buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 10 });
    expect(dismissKeyFor(near)).not.toBe(dismissKeyFor(reached));
  });

  it('shows nothing when no limit is near', () => {
    expect(buildUsageWarnings({ jobsLimit: 10, jobsUsedThisMonth: 2 })).toEqual([]);
  });
});
