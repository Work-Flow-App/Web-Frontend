/** What the list of all jobs says about each job. No React in here, so every rule can be tested on its own. */
import dayjs from 'dayjs';
import type { JobFilters, JobResponse, JobWorkflowResponse, WorkerResponse } from '../../../../services/api';
import { hasNobody, isOpenJob } from '../../../../utils/openJobs';
import { formatAddress } from '../../../../utils/googleGeocoding';
import type { Box } from '../../../templates/components/JobForm/boxes';
import { currentStepIndex, isFinished, isInProgress, sortSteps, stepTiming, workerIdsOf, type StepTone } from '../JobOverview/jobRules';
import { saidIn, valuesOfJob } from '../NewJob/newJob';
import { isWorth, readAdded, readWorth, wasAdded, writeRange, type Added, type Worth } from './priceAndDate';

export type JobTab = 'active' | 'completed' | 'cancelled' | 'archived';
export type Need = 'late' | 'nobody' | 'done';

export const TABS: { key: JobTab; name: string }[] = [
  { key: 'active', name: 'Active' },
  { key: 'completed', name: 'Done' },
  { key: 'cancelled', name: 'Cancelled' },
  { key: 'archived', name: 'Archived' },
];
export const NEEDS: { key: Need; name: string }[] = [
  { key: 'late', name: 'Late' },
  { key: 'nobody', name: 'Nobody going' },
  { key: 'done', name: 'All steps done' },
];

export const STATUS_NAMES: Record<string, string> = { NEW: 'New', PENDING: 'Pending', IN_PROGRESS: 'In progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled' };

/** loading: not here yet. none: the job has no workflow. failed: couldn't be read. */
export type StepsOf = JobWorkflowResponse | 'loading' | 'none' | 'failed';

export interface Row {
  id: number;
  no: string;
  created: string;
  createdAt: string;
  customer: string;
  client: string;
  /** The bold part of the address: the postcode, or the street for a job without one */
  place: string;
  town: string;
  street: string;
  address: string;
  template: string;
  workflow: string;
  status: string;
  value?: number;
  workerIds: number[];
  step: { loading: boolean; total: number; done: number; name: string; says: string; tone: StepTone };
  needs: Need[];
  job: JobResponse;
}

const FEW = 20;
const MOST_EXTRA = 20;
/** Is it better to read every job's steps in one request than these ones one by one? */
export const readTogether = (wanted: number, total: number) => wanted > FEW && total <= wanted * MOST_EXTRA;

const stepOf = (job: JobResponse, workflow: StepsOf, now: number): Pick<Row, 'step' | 'needs' | 'workerIds'> => {
  const plain = { loading: false, total: 0, done: 0, says: '', tone: 'plain' as StepTone };
  const everyone = job.assignedWorkerIds ?? [];
  // Known without the steps, so its count is right at once
  const nobody: Need[] = isOpenJob(job) && hasNobody(job) ? ['nobody'] : [];
  // Nobody looks up the steps of a job that's over from the list, so they aren't asked for until it is opened
  if (workflow === 'loading' && !isOpenJob(job)) {
    const finished = !job.archived && job.status === 'COMPLETED';
    return { step: { ...plain, ...(finished && { total: 1, done: 1 }), name: job.archived ? 'Archived' : finished ? 'Finished' : 'Cancelled' }, needs: [], workerIds: everyone };
  }
  if (workflow === 'loading') return { step: { ...plain, loading: true, name: '' }, needs: nobody, workerIds: everyone };
  if (workflow === 'failed') return { step: { ...plain, name: 'Couldn’t load the steps' }, needs: nobody, workerIds: everyone };
  const steps = workflow === 'none' ? [] : sortSteps(workflow.steps);
  if (!steps.length) {
    return { step: { ...plain, name: 'No steps', ...(nobody.length && { says: 'Nobody going', tone: 'late' as StepTone }) }, needs: nobody, workerIds: everyone };
  }

  const total = steps.length;
  const index = currentStepIndex(steps);
  if (index < 0) {
    return { step: { ...plain, total, done: total, name: 'All steps done', says: isOpenJob(job) ? 'Ready to finish' : '', tone: isOpenJob(job) ? 'soon' : 'plain' }, needs: isOpenJob(job) ? ['done', ...nobody] : [], workerIds: everyone };
  }
  const step = steps[index];
  const done = steps.filter(isFinished).length;
  const base = { ...plain, total, done, name: step.name || 'No name' };
  const workerIds = workerIdsOf(step);
  // Lateness means nothing once a job is finished, cancelled or put away
  if (!isOpenJob(job)) return { step: { ...base, says: `${done} of ${total} done` }, needs: [], workerIds };

  const timing = isInProgress(step) ? stepTiming(step, now, []) : { text: done ? 'Waiting to start' : 'Not started', tone: 'plain' as StepTone };
  const late = timing.tone === 'late';
  const empty = !workerIds.length;
  return {
    // Late comes first: someone is needed, but the customer is already waiting
    step: { ...base, ...(empty && !late ? { says: nobody.length ? 'Nobody going' : 'Nobody on this step', tone: 'late' as StepTone } : { says: timing.text, tone: timing.tone }) },
    needs: late ? ['late', ...nobody] : nobody,
    workerIds,
  };
};

export const rowOf = (job: JobResponse, workflow: StepsOf, now: number): Row => {
  const { street, city, postalCode } = job.address ?? {};
  const day = dayjs(job.createdAt);
  return {
    id: job.id ?? 0,
    no: String(job.jobRef ?? job.id ?? ''),
    created: job.createdAt && day.isValid() ? day.format(day.year() === dayjs(now).year() ? 'D MMM' : 'D MMM YYYY') : '',
    createdAt: job.createdAt ?? '',
    customer: job.customerName || '',
    client: job.clientName || '',
    place: postalCode || street || city || '',
    town: postalCode || street ? city || '' : '',
    street: postalCode ? street || '' : '',
    address: formatAddress(job.address),
    template: job.templateName || '',
    workflow: job.workflowName || '',
    status: STATUS_NAMES[job.status ?? ''] ?? '',
    value: job.estimateTotalNet ?? undefined,
    job,
    ...stepOf(job, workflow, now),
  };
};

export const inTab = (job: JobResponse, tab: JobTab) => {
  if (tab === 'archived') return true;
  if (tab === 'completed') return job.status === 'COMPLETED';
  if (tab === 'cancelled') return job.status === 'CANCELLED';
  return job.status !== 'COMPLETED' && job.status !== 'CANCELLED';
};

// ── Finding ──────────────────────────────────────────────────────────────────

/** Jobs of the workers whose name was typed. The API doesn't look at workers. */
export const jobsOfWorker = (jobs: JobResponse[], workers: WorkerResponse[], typed: string) => {
  const wanted = typed.trim().toLowerCase();
  if (wanted.length < 2) return [];
  const ids = new Set(workers.filter((worker) => worker.name?.toLowerCase().includes(wanted)).map((worker) => worker.id));
  return ids.size ? jobs.filter((job) => job.assignedWorkerIds?.some((id) => ids.has(id))) : [];
};
/** Archived jobs come without a search, so they're searched here */
export const searchJobs = (jobs: JobResponse[], typed: string) => {
  const wanted = typed.trim().toLowerCase();
  return jobs.filter((job) => [String(job.jobRef ?? ''), job.customerName, job.clientName, job.templateName, job.workflowName, formatAddress(job.address)].some((text) => text?.toLowerCase().includes(wanted)));
};
export const isToday = (job: JobResponse, now: number) => dayjs(job.createdAt).isSame(dayjs(now), 'day');

// ── Order ────────────────────────────────────────────────────────────────────

export type SortKey = 'job' | 'customer' | 'place' | 'template' | 'step' | 'value';
export interface Sort {
  by: SortKey;
  up: boolean;
}
export const NEWEST_FIRST: Sort = { by: 'job', up: false };

/** What needs someone comes first */
const urgency = ({ needs, step }: Row) => {
  if (needs.includes('late')) return 0;
  if (needs.includes('nobody')) return 1;
  if (needs.includes('done')) return 2;
  return step.tone === 'soon' ? 3 : 4;
};
const words = (of: (row: Row) => string) => (a: Row, b: Row) => of(a).localeCompare(of(b), undefined, { numeric: true, sensitivity: 'base' });
const ORDER: Record<SortKey, { empty: (row: Row) => boolean; compare: (a: Row, b: Row) => number }> = {
  job: { empty: () => false, compare: words((row) => row.createdAt) },
  customer: { empty: (row) => !row.customer, compare: words((row) => row.customer) },
  place: { empty: (row) => !row.job.address?.postalCode, compare: words((row) => row.place) },
  template: { empty: (row) => !row.template, compare: words((row) => row.template) },
  step: { empty: (row) => row.step.loading, compare: (a, b) => urgency(a) - urgency(b) },
  value: { empty: (row) => row.value === undefined, compare: (a, b) => (a.value ?? 0) - (b.value ?? 0) },
};
/** Rows with nothing to sort on stay at the end, in both directions. */
export const sortRows = (rows: Row[], { by, up }: Sort): Row[] => {
  const { empty, compare } = ORDER[by];
  return [...rows].sort((a, b) => Number(empty(a)) - Number(empty(b)) || compare(a, b) * (up ? 1 : -1) || b.createdAt.localeCompare(a.createdAt));
};
/** The first tap on a column puts the most useful end on top; the second turns it round. */
export const nextSort = (now: Sort, by: SortKey): Sort => (now.by === by ? { by, up: !now.up } : { by, up: by !== 'value' && by !== 'job' });

export const worthOf = (rows: Row[]) => rows.reduce((sum, row) => sum + (row.value ?? 0), 0);

/** The template's own boxes of one job: "Kind of job: Blocked drain" */
export const factsOf = (boxes: Box[], job: JobResponse) => {
  const values = valuesOfJob(boxes, job);
  return boxes.flatMap((box) => {
    const [text] = box.kind === 'yesno' ? (values[box.id] ? [values[box.id] === 'true' ? 'Yes' : 'No'] : []) : saidIn([box], values);
    return text ? [{ id: box.id, label: box.label, text }] : [];
  });
};

// ── The address bar. Keeping the view there means Back returns to the same list. ─────────────

const FILTERS: { param: string; key: NameKey; name: string }[] = [
  { param: 'status', key: 'status', name: 'Status' },
  { param: 'template', key: 'templateName', name: 'Template' },
  { param: 'customer', key: 'customerName', name: 'Customer' },
  { param: 'client', key: 'clientName', name: 'Client' },
  { param: 'workflow', key: 'workflowName', name: 'Workflow' },
];
export interface View {
  tab: JobTab;
  search: string;
  today: boolean;
  added?: Added;
  worth?: Worth;
  filters: JobFilters;
}

/** What the list can be narrowed by, one line each in the filter */
type NameKey = 'status' | 'templateName' | 'customerName' | 'clientName' | 'workflowName';
export type FilterKey = 'added' | 'worth' | NameKey;
const sameName = (a?: string | null, b?: string) => (a ?? '').trim() === (b ?? '').trim();
/** Everything that is chosen, apart from one: how many jobs would each choice of that one give? */
export const isChosen = (job: JobResponse, { added, worth, filters }: Pick<View, 'added' | 'worth' | 'filters'>, apart?: FilterKey) =>
  (apart === 'added' || !added || wasAdded(job, added)) && (apart === 'worth' || !worth || isWorth(job, worth)) && FILTERS.every(({ key }) => key === apart || !filters[key] || sameName(job[key], filters[key]));
/** The names in these jobs, with how many jobs each has */
export const namesIn = (jobs: JobResponse[], key: NameKey) => {
  const counts = new Map<string, number>();
  for (const job of jobs) {
    const name = job[key]?.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
};

export const viewFrom = (params: URLSearchParams): View => {
  const tab = TABS.find((one) => one.key === params.get('tab'))?.key ?? 'active';
  const filters: JobFilters = {};
  // Only active jobs have more than one status
  for (const { param, key } of FILTERS) if (params.get(param) && (key !== 'status' || tab === 'active')) filters[key] = params.get(param)!;
  const added = readAdded(params.get('added'));
  const worth = readWorth(params.get('worth'));
  return { tab, search: params.get('search') ?? '', today: params.get('created') === 'today', ...(added && { added }), ...(worth && { worth }), filters };
};
export const paramsFrom = ({ tab, search, today, added, worth, filters }: View): URLSearchParams => {
  const params = new URLSearchParams();
  if (tab !== 'active') params.set('tab', tab);
  if (search) params.set('search', search);
  if (today) params.set('created', 'today');
  if (added) params.set('added', writeRange(added.from, added.to));
  if (worth) params.set('worth', writeRange(worth.min, worth.max));
  for (const { param, key } of FILTERS) if (filters[key]) params.set(param, filters[key]!);
  return params;
};
export const filterNames = (filters: JobFilters) =>
  FILTERS.flatMap(({ key, name }) => (filters[key] ? [{ key, text: `${name}: ${key === 'status' ? (STATUS_NAMES[filters[key]!] ?? filters[key]) : filters[key]}` }] : []));
