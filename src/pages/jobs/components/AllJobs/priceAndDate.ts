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

// ── Bars ─────────────────────────────────────────────────────────────────────

export interface Bar<Range> {
  /** Under the bar, on one line or two */
  label: string[];
  /** Read out to people who can't see the bar */
  name: string;
  range: Range;
}

const MONTHS = 12;
/** The last 12 months. With older jobs, the first bar holds everything before the other 11. */
export const monthBars = (jobs: Job[], now: number): Bar<Added>[] => {
  const months = Array.from({ length: MONTHS }, (_, i) => dayjs(now).startOf('month').subtract(MONTHS - 1 - i, 'month'));
  const bars = months.map((month): Bar<Added> => ({ label: [month.format('MMM')], name: month.format('MMMM YYYY'), range: { from: month.format(DAY), to: month.endOf('month').format(DAY) } }));
  const first = months[0].format(DAY);
  if (!jobs.some((job) => dayOf(job) !== '' && dayOf(job) < first)) return bars;
  const before = months[1].subtract(1, 'day');
  return [{ label: ['Older'], name: `Until ${before.format('MMMM YYYY')}`, range: { to: before.format(DAY) } }, ...bars.slice(1)];
};

const STEPS = [
  [100, 250, 500, 1000],
  [250, 500, 1000, 2500],
  [1000, 2500, 5000, 10000],
  [5000, 10000, 25000, 50000],
  [25000, 50000, 100000, 250000],
];
/** Small prices for a company with small jobs, large ones for a company with large jobs */
const stepsFor = (jobs: Job[]) => {
  const prices = jobs.map(priceOf).filter((price) => price > 0).sort((a, b) => a - b);
  if (!prices.length) return STEPS[1];
  const most = prices[Math.floor((prices.length - 1) * 0.8)];
  return STEPS.find((steps) => steps[3] >= most) ?? STEPS[STEPS.length - 1];
};
/** `short` is for the little room under a bar: £25K */
export const priceBars = (jobs: Job[], money: (value: number) => string, short = money): Bar<Worth>[] => {
  const steps = stepsFor(jobs);
  const last = steps[steps.length - 1];
  return [
    { label: ['No', 'price'], name: 'No price yet', range: { min: 0, max: 0 } },
    ...steps.map((max, i): Bar<Worth> => {
      const words = (say: typeof money) => (i === 0 ? ['Up to', say(max)] : [`${say(steps[i - 1])} to`, say(max)]);
      return { label: words(short), name: words(money).join(' '), range: { min: (steps[i - 1] ?? 0) + PENNY, max } };
    }),
    { label: ['Over', short(last)], name: `Over ${money(last)}`, range: { min: last + PENNY } },
  ];
};

export const countIn = <Range>(jobs: Job[], bars: Bar<Range>[], fits: (job: Job, range: Range) => boolean) => {
  const counts = bars.map(() => 0);
  for (const job of jobs) {
    const at = bars.findIndex(({ range }) => fits(job, range));
    if (at >= 0) counts[at] += 1;
  }
  return counts;
};

type Ends = [first: number, last: number];
const overlap = <T extends string | number>(from: T | undefined, to: T | undefined, a: T | undefined, b: T | undefined) =>
  (to === undefined || a === undefined || a <= to) && (from === undefined || b === undefined || b >= from);
const endsOf = (lit: boolean[]): Ends | null => (lit.includes(true) ? [lit.indexOf(true), lit.lastIndexOf(true)] : null);

export const litMonths = (bars: Bar<Added>[], { from, to }: Added) => endsOf(bars.map(({ range }) => overlap(from, to, range.from, range.to)));
export const litPrices = (bars: Bar<Worth>[], { min, max }: Worth) => endsOf(bars.map(({ range }) => overlap(min, max, range.min, range.max)));

/** One press takes a bar, a press on another one takes everything up to it, a press on the only one lets go. */
export const pressBar = (lit: Ends | null, at: number): Ends | null => {
  if (!lit) return [at, at];
  const [first, last] = lit;
  if (at < first) return [at, last];
  if (at > last) return [first, at];
  return first === last ? null : [at, at];
};
export const addedFrom = (bars: Bar<Added>[], [first, last]: Ends): Added => ({ from: bars[first].range.from, to: bars[last].range.to });
export const worthFrom = (bars: Bar<Worth>[], [first, last]: Ends): Worth => ({ min: bars[first].range.min, max: bars[last].range.max });

export const lastMonths = (count: number, now: number): Added => ({ from: dayjs(now).startOf('month').subtract(count - 1, 'month').format(DAY), to: dayjs(now).endOf('month').format(DAY) });
export const sameAdded = (a: Added | undefined, b: Added) => a?.from === b.from && a?.to === b.to;
export const sameWorth = (a: Worth | undefined, b: Worth) => a?.min === b.min && a?.max === b.max;

// ── In words ─────────────────────────────────────────────────────────────────

export const addedSays = ({ from, to }: Added, now: number): string => {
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
