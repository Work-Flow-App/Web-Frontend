/** Finding jobs by when they were added and what they are worth. Every job is already in the browser, so none of this asks the API. */
import dayjs from 'dayjs';
import type { JobResponse } from '../../../../services/api';

/** Days like 2026-12-26, both included */
export interface Added {
  from?: string;
  to?: string;
}
/** Before tax, both included. 0 to 0 is "no price yet". */
export interface Worth {
  min?: number;
  max?: number;
}
type Job = Pick<JobResponse, 'createdAt' | 'estimateTotalNet'>;

const DAY = 'YYYY-MM-DD';
const PENNY = 0.01;

const dayOf = ({ createdAt }: Job) => {
  if (!createdAt) return '';
  // The backend sends local time without a zone, so the day is already there. Thousands of jobs make that worth it.
  return /(Z|[+-]\d\d:\d\d)$/.test(createdAt) ? dayjs(createdAt).format(DAY) : createdAt.slice(0, 10);
};
const priceOf = (job: Job) => job.estimateTotalNet ?? 0;

export const wasAdded = (job: Job, { from, to }: Added) => {
  const day = dayOf(job);
  return day !== '' && (!from || day >= from) && (!to || day <= to);
};
export const isWorth = (job: Job, { min, max }: Worth) => {
  const price = priceOf(job);
  return (min === undefined || price >= min) && (max === undefined || price <= max);
};

// ── Ready-made choices ───────────────────────────────────────────────────────

const monthsAgo = (first: number, last: number, now: number): Added => ({ from: dayjs(now).startOf('month').subtract(first, 'month').format(DAY), to: dayjs(now).subtract(last, 'month').endOf('month').format(DAY) });
export const ADDED_CHOICES: { name: string; range: (now: number) => Added }[] = [
  { name: 'This month', range: (now) => monthsAgo(0, 0, now) },
  { name: 'Last month', range: (now) => monthsAgo(1, 1, now) },
  { name: 'Last 3 months', range: (now) => monthsAgo(2, 0, now) },
  { name: 'Last 6 months', range: (now) => monthsAgo(5, 0, now) },
];

const STEPS = [
  [100, 500],
  [250, 1000],
  [1000, 5000],
  [5000, 25000],
  [25000, 100000],
];
/** Small prices for a company with small jobs, large ones for a company with large jobs */
export const worthChoices = (jobs: Job[]): Worth[] => {
  const prices = jobs.map(priceOf).filter((price) => price > 0).sort((a, b) => a - b);
  const middle = prices[Math.floor((prices.length - 1) / 2)] ?? STEPS[1][1];
  const [low, high] = STEPS.find((steps) => steps[1] >= middle) ?? STEPS[STEPS.length - 1];
  return [
    { min: 0, max: 0 },
    { min: PENNY, max: low },
    { min: low + PENNY, max: high },
    { min: high + PENNY },
  ];
};
export const sameAdded = (a: Added | undefined, b: Added) => a?.from === b.from && a?.to === b.to;
export const sameWorth = (a: Worth | undefined, b: Worth) => a?.min === b.min && a?.max === b.max;

// ── In words ─────────────────────────────────────────────────────────────────

export const addedSays = ({ from, to }: Added, now: number): string => {
  const ready = ADDED_CHOICES.find(({ range }) => sameAdded({ from, to }, range(now)));
  if (ready) return ready.name;
  const [a, b] = [dayjs(from), dayjs(to)];
  const thisYear = dayjs(now).year();
  const old = (from !== undefined && a.year() !== thisYear) || (to !== undefined && b.year() !== thisYear);
  const wholeMonths = from && to && a.date() === 1 && b.isSame(b.endOf('month'), 'day');
  const say = (day: dayjs.Dayjs) => day.format(`${wholeMonths ? 'MMMM' : 'D MMM'}${old ? ' YYYY' : ''}`);
  if (from && to) return say(a) === say(b) ? say(a) : `${say(a)} to ${say(b)}`;
  return from ? `From ${say(a)}` : `Until ${say(b)}`;
};
export const worthSays = ({ min, max }: Worth, money: (value: number) => string): string => {
  if (min === 0 && max === 0) return 'No price yet';
  // 250.01 is how "more than 250" is kept
  const isOver = min !== undefined && Math.round((min % 1) * 100) === 1;
  const low = money(isOver ? Math.floor(min) : (min ?? 0));
  if (max === undefined) return `${isOver ? 'Over' : 'From'} ${low}`;
  return min === PENNY ? `Up to ${money(max)}` : `${low} to ${money(max)}`;
};

/** "1,250" and "1250,50" are both prices. Nothing typed is no limit. */
export const priceTyped = (typed: string): number | undefined => {
  const clean = typed.replace(/[^\d.,]/g, '').replace(/,(\d{1,2})$/, '.$1').replace(/,/g, '');
  const price = Number(clean);
  return clean === '' || !Number.isFinite(price) ? undefined : price;
};

// ── The address bar: 2026-10-01_2026-12-31, or with one side left out ────────

export const readAdded = (text: string | null): Added | undefined => {
  const [, from, to] = /^(\d{4}-\d\d-\d\d)?_(\d{4}-\d\d-\d\d)?$/.exec(text ?? '') ?? [];
  const real = (day?: string) => (day && dayjs(day).format(DAY) === day ? day : undefined);
  const added = { ...(real(from) && { from }), ...(real(to) && { to }) };
  return Object.keys(added).length ? added : undefined;
};
export const readWorth = (text: string | null): Worth | undefined => {
  const [, min, max] = /^(\d+(?:\.\d+)?)?_(\d+(?:\.\d+)?)?$/.exec(text ?? '') ?? [];
  const worth = { ...(min && { min: Number(min) }), ...(max && { max: Number(max) }) };
  return Object.keys(worth).length ? worth : undefined;
};
export const writeRange = (from?: string | number, to?: string | number) => `${from ?? ''}_${to ?? ''}`;
