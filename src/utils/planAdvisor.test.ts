import { describe, it, expect } from 'vitest';
import {
  quotePlan,
  recommendPlan,
  findCrossoverHeadcount,
  describeJobsPace,
  computeValue,
  describePayback,
  formatMoney,
  formatPrice,
  shouldNudgeCustomPlan,
  JOBS_ABOVE_ALL_PLANS,
} from './planAdvisor';

const answers = (headcount: number, jobsPerMonth = 30, needsProfessionalFeatures = false) => ({
  headcount,
  jobsPerMonth,
  needsProfessionalFeatures,
});

describe('quotePlan', () => {
  it('prices a team inside the included seats at the base price', () => {
    expect(quotePlan('STARTER', 3).monthlyTotal).toBe(29);
    expect(quotePlan('PROFESSIONAL', 8).monthlyTotal).toBe(59);
  });

  it('adds extra seats at each plan price', () => {
    expect(quotePlan('STARTER', 8)).toMatchObject({ extraSeats: 5, extraSeatsCost: 37.5, monthlyTotal: 66.5 });
const professional = quotePlan('PROFESSIONAL', 12);
    expect(professional.extraSeats).toBe(4);
    expect(formatPrice(professional.extraSeatsCost)).toBe('£23.80');
    expect(formatPrice(professional.monthlyTotal)).toBe('£82.80');
  });
});

describe('recommendPlan', () => {
  it('suggests Starter for teams of up to 3 people', () => {
    expect(recommendPlan(answers(1)).recommended).toBe('STARTER');
    expect(recommendPlan(answers(3)).recommended).toBe('STARTER');
  });

  it('suggests Professional for more than 3 people, even when Starter costs less', () => {
    const rec = recommendPlan(answers(4));
    expect(rec.recommended).toBe('PROFESSIONAL');
    expect(rec.quotes.STARTER.monthlyTotal).toBeLessThan(rec.quotes.PROFESSIONAL.monthlyTotal);
  });

  it('suggests Professional when estimates, invoices or the company page are wanted', () => {
    const rec = recommendPlan(answers(2, 30, true));
    expect(rec.recommended).toBe('PROFESSIONAL');
    expect(rec.fits.STARTER.fits).toBe(false);
  });

  it('suggests Professional above 70 jobs a month and nothing above 200', () => {
    expect(recommendPlan(answers(2, 120)).recommended).toBe('PROFESSIONAL');
    expect(recommendPlan(answers(2, JOBS_ABOVE_ALL_PLANS)).recommended).toBeNull();
  });

  it('suggests a custom plan from 20 people', () => {
    expect(recommendPlan(answers(19)).recommended).toBe('PROFESSIONAL');
    expect(recommendPlan(answers(20)).recommended).toBeNull();
  });

  it('flags a team larger than Starter allows', () => {
    expect(recommendPlan(answers(31)).fits.STARTER.fits).toBe(false);
  });
});

describe('findCrossoverHeadcount', () => {
  it('finds where Professional stops costing more than Starter', () => {
    expect(findCrossoverHeadcount()).toBe(7);
  });
});

describe('describeJobsPace', () => {
  it('describes jobs per working day', () => {
    expect(describeJobsPace(10)).toBe('Less than one job a working day.');
    expect(describeJobsPace(70)).toBe('About 3 jobs every working day.');
    expect(describeJobsPace(JOBS_ABOVE_ALL_PLANS)).toBe('More than 200 jobs a month.');
  });
});

describe('computeValue', () => {
  it('adds the value of extra jobs and saved time', () => {
    const v = computeValue({ jobValue: 1000, extraJobsPerMonth: 1, adminHoursSavedPerWeek: 2, hourlyRate: 40, monthlyCost: 79 });
    expect(v.winValue).toBe(1000);
    expect(v.timeValue).toBe(347);
    expect(v.total).toBe(1347);
    expect(v.net).toBe(1268);
    expect(v.multiple).toBe(17.1);
  });

  it('counts no job value when none was chosen and never divides by zero', () => {
    const v = computeValue({ jobValue: null, extraJobsPerMonth: 3, adminHoursSavedPerWeek: 0, hourlyRate: 40, monthlyCost: 0 });
    expect(v.total).toBe(0);
    expect(v.multiple).toBe(0);
  });
});

describe('describePayback', () => {
  it('says how many months one job covers', () => {
    expect(describePayback(1000, 79, 'Professional')).toBe('One £1,000 job pays for Professional for 12 months.');
  });

  it('says how many jobs cover a month when a job is worth less than the plan', () => {
    expect(describePayback(200, 589, 'Professional')).toBe('3 jobs of £200 pay for Professional for a month.');
  });

  it('returns nothing without a job value', () => {
    expect(describePayback(null, 79, 'Starter')).toBe('');
  });
});

describe('formatMoney', () => {
  it('formats whole pounds with thousands separators', () => {
    expect(formatMoney(1347)).toBe('£1,347');
  });
});

describe('formatPrice', () => {
  it('keeps pence, so £7.50 is never shown as £8', () => {
    expect(formatPrice(29)).toBe('£29');
    expect(formatPrice(7.5)).toBe('£7.50');
    expect(formatPrice(66.5)).toBe('£66.50');
    expect(formatPrice(3 * 5.95)).toBe('£17.85');
    expect(formatPrice(20 * 5.95)).toBe('£119');
  });
});

describe('shouldNudgeCustomPlan', () => {
  it('only points to a custom plan above the 8 people Professional includes', () => {
    expect(shouldNudgeCustomPlan(8)).toBe(false);
    expect(shouldNudgeCustomPlan(9)).toBe(true);
    expect(shouldNudgeCustomPlan(19)).toBe(true);
  });

  it('leaves teams of 20 or more to the custom plan suggestion itself', () => {
    expect(shouldNudgeCustomPlan(20)).toBe(false);
  });
});
