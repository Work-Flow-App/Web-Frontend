/**
 * Pure logic behind the plan advisor on the subscribe page: which plan to suggest
 * for a team, what it costs, and what it could be worth. No React/MUI here so it can
 * be unit tested directly. Plan numbers come from PLAN_TIERS (single source of truth).
 */
import {
  PLAN_TIERS,
  computeExtraSeatsFromHeadcount,
  computePlanMonthlyTotal,
  type PaidPlanTierKey,
} from './subscriptionPricing';

export type PlanKey = PaidPlanTierKey;

/** Symbol shown next to every plan price. Change it here if billing moves to another currency. */
export const PRICE_SYMBOL = '£';

export const formatMoney = (amount: number): string =>
  `${PRICE_SYMBOL}${Math.round(amount).toLocaleString('en-GB')}`;

/** A plan or add-on price as charged, keeping pence when there are any (e.g. £2.50). */
export const formatPrice = (amount: number): string => {
  // Whole pence first: 3 x 5.95 is 17.849999... in JavaScript
  const price = Math.round(amount * 100) / 100;
  return `${PRICE_SYMBOL}${price.toLocaleString('en-GB', {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const PLAN_LABELS: Record<PlanKey, string> = {
  STARTER: 'Starter',
  PROFESSIONAL: 'Professional',
};

export const MAX_SEATS: Record<PlanKey, number> = { STARTER: 30, PROFESSIONAL: 100 };

/** Above this many people we suggest Professional, even where Starter would cost less. */
export const SUGGEST_PROFESSIONAL_ABOVE_HEADCOUNT = 3;

/** From this many people we suggest a custom plan instead of Starter or Professional. */
export const CUSTOM_PLAN_FROM_HEADCOUNT = 20;

export const PROFESSIONAL_DOCUMENTS_PER_MONTH = 500;
export const WORKING_DAYS_PER_MONTH = 22;
export const WEEKS_PER_MONTH = 52 / 12;

/** "More than 200 jobs" is stored as this value so it always exceeds every plan limit. */
export const JOBS_ABOVE_ALL_PLANS = 250;

export interface PlanQuote {
  plan: PlanKey;
  baseSeats: number;
  baseSeatCount: number;
  basePrice: number;
  extraSeats: number;
  extraSeatPrice: number;
  extraSeatsCost: number;
  monthlyTotal: number;
}

export function quotePlan(plan: PlanKey, headcount: number): PlanQuote {
  const tier = PLAN_TIERS[plan];
  const extraSeats = computeExtraSeatsFromHeadcount(headcount, tier.baseSeats);
  const monthlyTotal = computePlanMonthlyTotal({
    basePrice: tier.basePrice,
    extraSeats,
    extraSeatPrice: tier.extraSeatPrice,
    storageBlocks: 0,
    extraStorageBlockPrice: 0,
  });
  return {
    plan,
    baseSeats: tier.baseSeats,
    baseSeatCount: tier.baseSeats,
    basePrice: tier.basePrice,
    extraSeats,
    extraSeatPrice: tier.extraSeatPrice,
    extraSeatsCost: extraSeats * tier.extraSeatPrice,
    monthlyTotal,
  };
}

export interface AdvisorAnswers {
  headcount: number;
  jobsPerMonth: number;
  /** Wants estimates/invoices, the company page or case studies (Professional only). */
  needsProfessionalFeatures: boolean;
}

export interface PlanFit {
  fits: boolean;
  /** Why it does not fit, in plain words. Empty when it fits. */
  reason: string;
}

export function checkPlanFit(plan: PlanKey, answers: AdvisorAnswers): PlanFit {
  if (answers.headcount > MAX_SEATS[plan]) {
    return { fits: false, reason: `Up to ${MAX_SEATS[plan]} people` };
  }
  if (answers.jobsPerMonth > PLAN_TIERS[plan].jobsLimit) {
    return { fits: false, reason: `Up to ${PLAN_TIERS[plan].jobsLimit} jobs a month` };
  }
  if (plan === 'STARTER' && answers.needsProfessionalFeatures) {
    return { fits: false, reason: 'No estimates, invoices or company page' };
  }
  return { fits: true, reason: '' };
}

export interface Recommendation {
  recommended: PlanKey | null;
  fits: Record<PlanKey, PlanFit>;
  quotes: Record<PlanKey, PlanQuote>;
}

/**
 * Suggests a plan. When both fit, teams of up to 3 get Starter and bigger teams get
 * Professional (more people included, more jobs, room to grow), even if Starter costs less.
 */
export function recommendPlan(answers: AdvisorAnswers): Recommendation {
  const fits: Record<PlanKey, PlanFit> = {
    STARTER: checkPlanFit('STARTER', answers),
    PROFESSIONAL: checkPlanFit('PROFESSIONAL', answers),
  };
  const quotes: Record<PlanKey, PlanQuote> = {
    STARTER: quotePlan('STARTER', answers.headcount),
    PROFESSIONAL: quotePlan('PROFESSIONAL', answers.headcount),
  };
  let recommended: PlanKey | null = null;
  if (answers.headcount >= CUSTOM_PLAN_FROM_HEADCOUNT) {
    recommended = null;
  } else if (fits.STARTER.fits && fits.PROFESSIONAL.fits) {
    recommended = answers.headcount > SUGGEST_PROFESSIONAL_ABOVE_HEADCOUNT ? 'PROFESSIONAL' : 'STARTER';
  } else if (fits.PROFESSIONAL.fits) {
    recommended = 'PROFESSIONAL';
  } else if (fits.STARTER.fits) {
    recommended = 'STARTER';
  }
  return { recommended, fits, quotes };
}

/** First team size where Professional costs the same as or less than Starter (null if never within range). */
export function findCrossoverHeadcount(maxHeadcount = MAX_SEATS.STARTER): number | null {
  for (let n = 1; n <= maxHeadcount; n += 1) {
    if (quotePlan('PROFESSIONAL', n).monthlyTotal <= quotePlan('STARTER', n).monthlyTotal) return n;
  }
  return null;
}

export function describeJobsPace(jobsPerMonth: number): string {
  if (jobsPerMonth > PLAN_TIERS.PROFESSIONAL.jobsLimit) return 'More than 200 jobs a month.';
  const perDay = Math.round(jobsPerMonth / WORKING_DAYS_PER_MONTH);
  if (perDay < 1) return 'Less than one job a working day.';
  return `About ${perDay} ${perDay === 1 ? 'job' : 'jobs'} every working day.`;
}

export interface ValueInputs {
  jobValue: number | null;
  extraJobsPerMonth: number;
  adminHoursSavedPerWeek: number;
  hourlyRate: number;
  monthlyCost: number;
}

export interface ValueSummary {
  winValue: number;
  timeValue: number;
  total: number;
  net: number;
  /** Value divided by cost, to one decimal place. */
  multiple: number;
}

/** What the visitor's own guesses add up to. These are estimates the visitor types in, not promises. */
export function computeValue(input: ValueInputs): ValueSummary {
  const winValue = (input.jobValue ?? 0) * input.extraJobsPerMonth;
  const timeValue = Math.round(input.adminHoursSavedPerWeek * WEEKS_PER_MONTH * input.hourlyRate);
  const total = winValue + timeValue;
  const net = total - input.monthlyCost;
  const multiple = input.monthlyCost > 0 ? Math.round((total / input.monthlyCost) * 10) / 10 : 0;
  return { winValue, timeValue, total, net, multiple };
}

/** "One £1,000 job pays for Professional for 12 months." */
export function describePayback(jobValue: number | null, monthlyCost: number, planLabel: string): string {
  if (!jobValue || monthlyCost <= 0) return '';
  if (jobValue >= monthlyCost) {
    const months = Math.floor(jobValue / monthlyCost);
    return `One ${formatMoney(jobValue)} job pays for ${planLabel} for ${months} ${months === 1 ? 'month' : 'months'}.`;
  }
  const jobs = Math.ceil(monthlyCost / jobValue);
  return `${jobs} jobs of ${formatMoney(jobValue)} pay for ${planLabel} for a month.`;
}

/** Between Professional's included people and the custom plan threshold we still suggest Professional, but also point to a custom plan. */
export function shouldNudgeCustomPlan(headcount: number): boolean {
  return headcount > PLAN_TIERS.PROFESSIONAL.baseSeats && headcount < CUSTOM_PLAN_FROM_HEADCOUNT;
}
