/** What the dashboard says about the company's jobs. No React in here, so every rule can be tested on its own. */
import dayjs from 'dayjs';
import type { ExpiringCertificateResponse } from '../../../../services/api/certificate';
import type {
  InvoiceResponse,
  JobLocationResponse,
  JobResponse,
  LeaveRequestResponse,
  WorkerResponse,
  WorkflowEventJobResponse,
  WorkflowEventsResponse,
} from '../../../../services/api';

export const jobPath = (id?: number, tab = 'overview') => `/company/jobs/${id}/details?tab=${tab}`;
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

type Named = { customerName?: string; clientName?: string; jobRef?: number; templateName?: string; jobTitle?: string };
/** Who a job is for, or its number when nobody was added */
export const nameOfJob = (job: Named & { id?: number; jobId?: number }) =>
  job.customerName || job.clientName || `Job ${job.jobRef ?? job.id ?? job.jobId ?? ''}`.trim();

export const isOpen = (job: JobResponse) => job.status !== 'COMPLETED' && job.status !== 'CANCELLED' && !job.archived;
const hasPrice = (job: JobResponse) => (job.estimateTotalNet ?? 0) > 0;
const hasAddress = (job: JobResponse) => Boolean(job.address?.street?.trim() || job.address?.postalCode?.trim());
export const hasNobody = (job: JobResponse) => !job.assignedWorkerIds?.length;

// ─── Missing details ──────────────────────────────────────────────────────────

export interface Missing {
  job: JobResponse;
  what: string;
  fix: string;
  path: string;
}

/** Open jobs with something left out, one line each: the most important thing first. */
export const missingDetails = (jobs: JobResponse[]): Missing[] =>
  jobs.filter(isOpen).flatMap((job): Missing[] => {
    if (!job.customerName && !job.clientName) return [{ job, what: 'No customer', fix: 'Add customer', path: `/company/jobs/${job.id}/edit` }];
    if (!hasAddress(job)) return [{ job, what: 'No address', fix: 'Add address', path: jobPath(job.id) }];
    if (hasNobody(job)) return [{ job, what: 'Nobody is going', fix: 'Choose who', path: jobPath(job.id) }];
    if (!hasPrice(job)) return [{ job, what: 'No price yet', fix: 'Add price', path: jobPath(job.id, 'estimate') }];
    return [];
  });

// ─── The workflow board ───────────────────────────────────────────────────────

export interface Stage {
  name: string;
  count: number;
  late: number;
  jobs: WorkflowEventJobResponse[];
}

/** The server lists every stage in order, also the empty ones. */
export const stagesOf = (events?: WorkflowEventsResponse): Stage[] =>
  [...(events?.groups ?? [])]
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    .map((group, i) => {
      const jobs = group.jobs ?? [];
      return { name: group.stepName ?? `Stage ${i + 1}`, count: group.jobCount ?? jobs.length, late: jobs.filter((job) => job.currentStepSlaBreached).length, jobs };
    });

export const howLong = (since?: string, now = Date.now()) => {
  if (!since) return '';
  const minutes = Math.max(0, Math.floor((now - new Date(since).getTime()) / 60_000));
  if (minutes < 60) return count(minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? count(hours, 'hour') : count(Math.floor(hours / 24), 'day');
};

// ─── The team today ───────────────────────────────────────────────────────────

export const DAY_START = 7;
export const DAY_END = 18;
const hourOf = (date: Date) => date.getHours() + date.getMinutes() / 60;
const inDay = (hour: number) => Math.min(DAY_END, Math.max(DAY_START, hour));

export interface Bar {
  kind: 'now' | 'late' | 'booked';
  from: number;
  to: number;
  name: string;
  jobId?: number;
}
export interface TeamRow {
  worker: WorkerResponse;
  says: string;
  late: boolean;
  free: boolean;
  bars: Bar[];
  jobId?: number;
}

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
/** When a job is booked. A date typed without a time comes as midnight, and has no time to show. */
export const bookedAt = (job: JobLocationResponse): Date | null => {
  if (!job.scheduledTime || !/^\d{4}-\d{2}-\d{2}/.test(job.scheduledTime)) return null;
  const date = new Date(job.scheduledTime.length === 10 ? `${job.scheduledTime}T00:00` : job.scheduledTime);
  return Number.isNaN(date.getTime()) ? null : date;
};
const hasTime = (job: JobLocationResponse, date: Date) => ISO_TIME.test(job.scheduledTime ?? '') && (date.getHours() > 0 || date.getMinutes() > 0);
const clock = (date: Date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const STARTED = ['STARTED', 'ONGOING'];

/** Who is doing what. The server names a step's workers but the jobs list has their ids, so both are checked. */
export function teamToday(
  workers: WorkerResponse[],
  jobs: JobResponse[],
  stages: Stage[],
  places: JobLocationResponse[],
  now = new Date()
): TeamRow[] {
  const jobById = new Map(jobs.map((job) => [job.id, job]));
  const isOn = (worker: WorkerResponse, names: string[] | undefined, jobId?: number) => {
    if (!worker.name || !names?.includes(worker.name)) return false;
    const ids = jobById.get(jobId)?.assignedWorkerIds;
    return !ids || ids.includes(worker.id!);
  };
  const steps = stages.flatMap((stage) => stage.jobs).filter((job) => STARTED.includes(job.currentStepStatus ?? ''));
  const today = places
    .flatMap((job) => {
      const date = bookedAt(job);
      return date && dayjs(date).isSame(now, 'day') && job.status !== 'COMPLETED' && job.status !== 'CANCELLED' ? [{ job, date }] : [];
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const hour = inDay(hourOf(now));

  const rows = workers
    .filter((worker) => !worker.archived)
    .map((worker): TeamRow => {
      const doing = steps.filter((job) => isOn(worker, job.assignedWorkerNames, job.jobId));
      const booked = today.filter(({ job }) => isOn(worker, job.workerNames, job.jobId));
      const running = jobs.filter((job) => job.status === 'IN_PROGRESS' && !job.archived && job.assignedWorkerIds?.includes(worker.id!));
      const next = booked.find(({ job, date }) => hasTime(job, date) && date > now) ?? booked.find(({ job, date }) => !hasTime(job, date));
      const late = doing.some((job) => job.currentStepSlaBreached);

      const bars: Bar[] = [
        ...doing.slice(0, 1).map((job): Bar => {
          const start = job.currentStepStartedAt ? new Date(job.currentStepStartedAt) : now;
          const begun = dayjs(start).isSame(now, 'day') ? inDay(hourOf(start)) : DAY_START;
          // Always wide enough to see, and never outside the day: before 7 it sits at the very start
          const from = Math.max(DAY_START, Math.min(begun, hour - 0.4));
          return { kind: job.currentStepSlaBreached ? 'late' : 'now', from, to: Math.max(hour, from + 0.4), name: nameOfJob(job), jobId: job.jobId };
        }),
        ...booked
          .filter(({ job, date }) => hasTime(job, date) && date > now && hourOf(date) < DAY_END)
          .map(({ job, date }): Bar => ({ kind: 'booked', from: inDay(hourOf(date)), to: Math.min(DAY_END, inDay(hourOf(date)) + 1), name: `${nameOfJob(job)}, ${clock(date)}`, jobId: job.jobId })),
      ];

      const when = next && (hasTime(next.job, next.date) ? `at ${clock(next.date)}` : 'today');
      const says = doing.length
        ? `${nameOfJob(doing[0])}, ${doing[0].currentStepName ?? 'working'}${doing.length > 1 ? ` and ${count(doing.length - 1, 'more job')}` : ''}`
        : next
          ? `Next, ${nameOfJob(next.job)} ${when}`
          : running.length
            ? `On ${running.length === 1 ? nameOfJob(running[0]) : count(running.length, 'job')}`
            : 'Nothing booked today';
      return { worker, says, late, free: !doing.length && !booked.length && !running.length, bars, jobId: doing[0]?.jobId ?? next?.job.jobId ?? running[0]?.id };
    });

  const rank = (row: TeamRow) => (row.late ? 0 : row.bars.some((bar) => bar.kind === 'now') ? 1 : row.free ? 3 : 2);
  return rows.sort((a, b) => rank(a) - rank(b) || (a.worker.name ?? '').localeCompare(b.worker.name ?? ''));
}

// ─── Things that need the admin ───────────────────────────────────────────────

export interface Attention {
  id: string;
  title: string;
  detail: string;
  button: string;
  path?: string;
  /** Opens one of the boxes on this page instead of leaving it. "nobody" opens the list of jobs without a worker. */
  box?: 'flow' | 'off' | 'certificates' | 'nobody';
}

export function thingsToDo(stages: Stage[], jobs: JobResponse[], leave: LeaveRequestResponse[], certificates: ExpiringCertificateResponse[]): Attention[] {
  const list: Attention[] = [];
  const late = stages.flatMap((stage) => stage.jobs).filter((job) => job.currentStepSlaBreached);
  const nobody = jobs.filter((job) => isOpen(job) && hasNobody(job));
  const asking = leave.filter((request) => request.status === 'PENDING');
  const ending = [...certificates].sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)[0];

  if (late.length === 1) list.push({ id: 'late', title: nameOfJob(late[0]), detail: late[0].currentStepName ? `Late on ${late[0].currentStepName}` : 'Past its time limit', button: 'Open job', path: jobPath(late[0].jobId) });
  if (late.length > 1) list.push({ id: 'late', title: `${late.length} jobs are late`, detail: `${nameOfJob(late[0])} and ${late.length - 1} more`, button: 'See them', box: 'flow' });
  if (nobody.length === 1) list.push({ id: 'nobody', title: nameOfJob(nobody[0]), detail: 'Nobody is going yet', button: 'Choose who', path: jobPath(nobody[0].id) });
  if (nobody.length > 1) list.push({ id: 'nobody', title: `${nobody.length} jobs have nobody`, detail: `${nameOfJob(nobody[0])} and ${nobody.length - 1} more`, button: 'Choose who', box: 'nobody' });
  if (asking.length) list.push({ id: 'leave', title: asking.length === 1 ? (asking[0].workerName ?? 'Someone') : `${asking.length} people`, detail: 'Asking for time off', button: 'Answer', box: 'off' });
  if (ending) {
    const over = ending.daysUntilExpiry < 0;
    list.push({ id: 'certificate', title: ending.workerName, detail: over ? `${ending.name} has ended` : `${ending.name} ends ${ending.daysUntilExpiry === 0 ? 'today' : `in ${count(ending.daysUntilExpiry, 'day')}`}`, button: 'See it', box: 'certificates' });
  }
  return list;
}

// ─── Customers and work, from the newest jobs ─────────────────────────────────

export interface Share {
  name: string;
  value: number;
  jobs: number;
}

const MOST = 5;
/** Adds up jobs that share something. Cancelled ones brought nothing. */
const shareBy = (jobs: JobResponse[], keyOf: (job: JobResponse) => string | undefined, by: 'value' | 'jobs'): Share[] => {
  const shares = new Map<string, Share>();
  for (const job of jobs) {
    const name = job.status === 'CANCELLED' ? undefined : keyOf(job)?.trim();
    if (!name) continue;
    const share = shares.get(name) ?? { name, value: 0, jobs: 0 };
    shares.set(name, { name, value: share.value + (job.estimateTotalNet ?? 0), jobs: share.jobs + 1 });
  }
  return [...shares.values()]
    .filter((share) => share[by] > 0)
    .sort((a, b) => b[by] - a[by] || b.jobs - a.jobs)
    .slice(0, MOST);
};

/** "PR8" from "PR8 1AB". Other countries' codes, and towns, are kept whole. */
export const areaOf = (job: JobResponse) => {
  const code = job.address?.postalCode?.trim().toUpperCase();
  return code ? (/^([A-Z]{1,2}\d[A-Z\d]?)\s*\d[A-Z]{2}$/.exec(code)?.[1] ?? code) : job.address?.city?.trim();
};
export const bestCustomers = (jobs: JobResponse[]) => shareBy(jobs, (job) => job.customerName || job.clientName, 'value');
export const bestWork = (jobs: JobResponse[]) => shareBy(jobs, (job) => job.templateName || job.workflowName, 'value');
export const bestAreas = (jobs: JobResponse[]) => shareBy(jobs, areaOf, 'jobs');

export interface Point {
  label: string;
  value: number;
}

/** What a priced job is worth on average, for each of the last months */
export const averageByMonth = (jobs: JobResponse[], now = new Date(), months = 6): Point[] =>
  Array.from({ length: months }, (_, i) => {
    const month = dayjs(now).subtract(months - 1 - i, 'month');
    const priced = jobs.filter((job) => hasPrice(job) && job.status !== 'CANCELLED' && job.createdAt && dayjs(job.createdAt).isSame(month, 'month'));
    return { label: month.format('MMM'), value: priced.length ? priced.reduce((sum, job) => sum + job.estimateTotalNet!, 0) / priced.length : 0 };
  });

// ─── Days and weeks ───────────────────────────────────────────────────────────

const monday = (date: dayjs.Dayjs) => date.startOf('day').subtract((date.day() + 6) % 7, 'day');
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export interface Week {
  label: string;
  /** null for a day that hasn't come yet */
  days: (number | null)[];
  total: number;
}

/** Jobs added on each day, for the last weeks, oldest first */
export function addedByDay(jobs: JobResponse[], now = new Date(), weeks = 5): Week[] {
  const start = monday(dayjs(now)).subtract(weeks - 1, 'week');
  const added = new Map<string, number>();
  for (const job of jobs) {
    if (!job.createdAt) continue;
    const day = dayjs(job.createdAt).format('YYYY-MM-DD');
    added.set(day, (added.get(day) ?? 0) + 1);
  }
  return Array.from({ length: weeks }, (_, w) => {
    const first = start.add(w, 'week');
    const days = Array.from({ length: 7 }, (_, d) => {
      const day = first.add(d, 'day');
      return day.isAfter(now) ? null : (added.get(day.format('YYYY-MM-DD')) ?? 0);
    });
    return { label: first.format('D MMM'), days, total: days.reduce<number>((sum, n) => sum + (n ?? 0), 0) };
  });
}

/** The weekday most jobs are added on, or null when none were */
export const busiestDay = (weeks: Week[]) => {
  const totals = WEEKDAYS.map((_, d) => weeks.reduce((sum, week) => sum + (week.days[d] ?? 0), 0));
  const most = Math.max(...totals);
  return most ? WEEKDAYS[totals.indexOf(most)] : null;
};

export interface Day {
  label: string;
  date: string;
  jobs: number;
  value: number;
}
/** What is booked for today and the six days after it. Prices come from the newest jobs. */
export function nextDays(places: JobLocationResponse[], jobs: JobResponse[], now = new Date()): Day[] {
  const priceOf = new Map(jobs.map((job) => [job.id, job.estimateTotalNet ?? 0]));
  return Array.from({ length: 7 }, (_, i) => {
    const day = dayjs(now).add(i, 'day');
    const booked = places.filter((job) => {
      const date = bookedAt(job);
      return date && job.status !== 'CANCELLED' && dayjs(date).isSame(day, 'day');
    });
    return { label: day.format('ddd'), date: day.format('D'), jobs: booked.length, value: booked.reduce((sum, job) => sum + (priceOf.get(job.jobId) ?? 0), 0) };
  });
}

// ─── Invoices ─────────────────────────────────────────────────────────────────

/** Before VAT, like the job's value and the quotes */
const amountOf = (invoice: InvoiceResponse) => invoice.totalNet ?? invoice.grandTotal ?? 0;

export interface Pair {
  label: string;
  full: string;
  now: number;
  before: number;
  /** Still to come, so there is nothing to compare yet */
  ahead: boolean;
}

export function invoicedByMonth(invoices: InvoiceResponse[], now = new Date()): Pair[] {
  const today = dayjs(now);
  const sum = (year: number, month: number) =>
    invoices.reduce((total, invoice) => {
      const date = dayjs(invoice.createdAt);
      return invoice.createdAt && date.year() === year && date.month() === month ? total + amountOf(invoice) : total;
    }, 0);
  return Array.from({ length: 12 }, (_, month) => {
    const date = today.date(1).month(month);
    return { label: date.format('MMM'), full: date.format('MMMM'), now: sum(today.year(), month), before: sum(today.year() - 1, month), ahead: month > today.month() };
  });
}

/** This month in four parts, against the same days last month */
export function invoicedThisMonth(invoices: InvoiceResponse[], now = new Date()): Pair[] {
  const today = dayjs(now);
  const last = today.date(1).subtract(1, 'month');
  const parts = [1, 8, 15, 22].map((from, i) => ({ from, to: [7, 14, 21, 31][i] }));
  const sum = (month: dayjs.Dayjs, from: number, to: number) =>
    invoices.reduce((total, invoice) => {
      const date = dayjs(invoice.createdAt);
      return invoice.createdAt && date.isSame(month, 'month') && date.date() >= from && date.date() <= to ? total + amountOf(invoice) : total;
    }, 0);
  return parts.map(({ from, to }) => {
    const end = Math.min(to, today.daysInMonth());
    return { label: `${from} to ${end}`, full: `${from} to ${end} ${today.format('MMMM')}`, now: sum(today, from, to), before: sum(last, from, to), ahead: from > today.date() };
  });
}

/** Adds the months up as the year goes on */
export const runningTotal = (pairs: Pair[]): Pair[] => {
  let now = 0;
  let before = 0;
  return pairs.map((pair) => ({ ...pair, now: (now += pair.now), before: (before += pair.before) }));
};
