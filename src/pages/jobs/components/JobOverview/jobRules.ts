/**
 * The rules behind the job page: which step is current, how late it is, and what the admin
 * should do next. No React in here, so every rule can be tested on its own.
 */
import type { JobWorkflowStepResponse, WorkflowResponse, WorkflowStepResponse } from '../../../../services/api';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const statusOf = (step: JobWorkflowStepResponse) => (step.status ?? 'NOT_STARTED').toUpperCase();

export const isSkipped = (step: JobWorkflowStepResponse) => statusOf(step) === 'SKIPPED';
export const isDone = (step: JobWorkflowStepResponse) => statusOf(step) === 'COMPLETED';
export const isFinished = (step: JobWorkflowStepResponse) => isDone(step) || isSkipped(step);
export const isInProgress = (step: JobWorkflowStepResponse) => ['STARTED', 'ONGOING'].includes(statusOf(step));

/** The API sends worker ids as a JSON array, though the generated type says `Set`. */
export const workerIdsOf = (step: JobWorkflowStepResponse): number[] => Array.from(step.assignedWorkerIds ?? []);

export const sortSteps = (steps: JobWorkflowStepResponse[] = []): JobWorkflowStepResponse[] =>
  [...steps].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

/** The step being worked on, or the next one waiting to start. -1 when every step is finished. */
export const currentStepIndex = (steps: JobWorkflowStepResponse[]): number => {
  const started = steps.findIndex(isInProgress);
  return started >= 0 ? started : steps.findIndex((step) => !isFinished(step));
};

/** Only steps that haven't started, after the current one, can change place. */
export const canMoveStep = (steps: JobWorkflowStepResponse[], index: number): boolean => {
  const current = currentStepIndex(steps);
  const step = steps[index];
  return Boolean(step) && current >= 0 && index > current && !isFinished(step) && !isInProgress(step);
};

/** Moves one step, leaving the order alone when that would move a step that has started. */
export const moveStep = (steps: JobWorkflowStepResponse[], from: number, to: number): JobWorkflowStepResponse[] => {
  if (from === to || !canMoveStep(steps, from) || !canMoveStep(steps, to)) return steps;
  const next = [...steps];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};

/** The steps whose saved place differs from where they are now (places start at 1). */
export const orderChanges = (steps: JobWorkflowStepResponse[]): { id: number; orderIndex: number }[] =>
  steps.flatMap((step, i) => (step.id !== undefined && step.orderIndex !== i + 1 ? [{ id: step.id, orderIndex: i + 1 }] : []));

export const joinNames = (names: string[]): string =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/** Names on a button need to be short: "Robert", not "Robert Hill" */
export const firstName = (name: string): string => name.trim().split(/\s+/)[0] || name;

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** 45 → "45 minutes", 270 → "4 hours 30 minutes" */
export const formatWorked = (minutes: number): string => {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return plural(rest, 'minute');
  return rest ? `${plural(hours, 'hour')} ${plural(rest, 'minute')}` : plural(hours, 'hour');
};

/** 30 → "30 minutes", 90 → "1 hour 30 minutes", 1500 → "1 day 1 hour" */
export const formatAllowed = (minutes?: number): string => {
  if (!minutes) return '';
  if (minutes < 24 * 60) return formatWorked(minutes);
  // From a day on, a few minutes more or less don't matter
  const total = Math.round(minutes / 60);
  const hours = total % 24;
  return [plural(Math.floor(total / 24), 'day'), hours ? plural(hours, 'hour') : ''].filter(Boolean).join(' ');
};

/** The boxes to type a time in. Empty means none of that part. */
export interface TimeParts {
  days: string;
  hours: string;
  minutes: string;
}
export const splitTime = (minutes = 0): TimeParts => {
  const part = (amount: number) => (amount ? String(Math.floor(amount)) : '');
  return { days: part(Math.floor(minutes / 1440)), hours: part(Math.floor((minutes % 1440) / 60)), minutes: part(minutes % 60) };
};
export const joinTime = ({ days, hours, minutes }: TimeParts): number => (Number(days) || 0) * 1440 + (Number(hours) || 0) * 60 + (Number(minutes) || 0);

const deadlineOf = (step: JobWorkflowStepResponse): number | null => {
  if (!step.startedAt || !step.maximumDurationMinutes) return null;
  const started = new Date(step.startedAt).getTime();
  return Number.isNaN(started) ? null : started + step.maximumDurationMinutes * MINUTE;
};

/** "2 days late", counting part of a day in hours */
const lateText = (ms: number): string =>
  ms >= DAY ? `${plural(Math.floor(ms / DAY), 'day')} late` : `${plural(Math.max(1, Math.floor(ms / (60 * MINUTE))), 'hour')} late`;

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

export type StepTone = 'plain' | 'soon' | 'late';

export interface StepTiming {
  text: string;
  tone: StepTone;
}

/** What the step list says about a step: done, late, due soon, or who's on it. */
export const stepTiming = (step: JobWorkflowStepResponse, now: number, workerNames: string[]): StepTiming => {
  if (isSkipped(step)) return { text: 'Skipped', tone: 'plain' };
  const deadline = deadlineOf(step);

  if (isDone(step)) {
    const over = deadline !== null && step.completedAt ? new Date(step.completedAt).getTime() - deadline : 0;
    return over > 0 ? { text: `Done, ${lateText(over)}`, tone: 'late' } : { text: 'Done', tone: 'plain' };
  }

  if (isInProgress(step)) {
    if (deadline === null) return { text: 'In progress', tone: 'plain' };
    if (now > deadline) return { text: lateText(now - deadline), tone: 'late' };
    const days = Math.round((startOfDay(deadline) - startOfDay(now)) / DAY);
    if (days <= 0) return { text: 'Due today', tone: 'soon' };
    if (days === 1) return { text: 'Due tomorrow', tone: 'soon' };
    return { text: `Due in ${days} days`, tone: 'plain' };
  }

  if (!workerNames.length) return { text: 'No worker yet', tone: 'plain' };
  return { text: workerNames.length > 2 ? `${workerNames.length} workers` : joinNames(workerNames), tone: 'plain' };
};

export type NeedAction =
  | { type: 'add-customer' }
  | { type: 'add-client' }
  | { type: 'open-details'; at: 'contact' | 'address' }
  | { type: 'complete-job' }
  | { type: 'open-step'; stepId: number; part: StepPart };

/** The parts of an open step */
export type StepPart = 'workers' | 'photos' | 'hours' | 'messages' | 'instructions' | 'time';

export interface Need {
  key: string;
  title: string;
  text: string;
  actions: { label: string; action: NeedAction }[];
}

export interface NeedsInput {
  steps: JobWorkflowStepResponse[];
  now: number;
  nameOf: (workerId: number) => string | undefined;
  hasCustomer: boolean;
  hasClient: boolean;
  /** The customer's name when they are linked but can't be phoned or emailed */
  unreachableCustomer?: string;
  hasAddress: boolean;
  jobClosed: boolean;
  /** Whether the current step has these photos; undefined until they have loaded */
  currentPhotos?: { before: boolean; after: boolean };
}

/** Everything waiting for the admin, most urgent first. */
export function buildNeeds(input: NeedsInput): Need[] {
  const { steps, now, nameOf, hasCustomer, hasClient, unreachableCustomer, hasAddress, jobClosed, currentPhotos } = input;
  if (jobClosed) return [];

  const needs: Need[] = [];
  const index = currentStepIndex(steps);
  const current = index >= 0 ? steps[index] : undefined;

  // Nobody to call and nobody to bill, so this comes before anything about the work
  if (!hasCustomer && !hasClient) {
    needs.push({
      key: 'party',
      title: 'Who is this job for?',
      text: 'Add a customer or a client. You need one before you can make an invoice.',
      actions: [
        { label: 'Add customer', action: { type: 'add-customer' } },
        { label: 'Add client', action: { type: 'add-client' } },
      ],
    });
  } else if (!hasCustomer) {
    needs.push({
      key: 'party',
      title: 'This job has no customer',
      text: 'Add the person at the address, so your team knows who to call.',
      actions: [{ label: 'Add customer', action: { type: 'add-customer' } }],
    });
  }

  if (steps.length > 0 && !current) {
    needs.push({
      key: 'finished',
      title: 'All steps are finished',
      text: 'If nothing else is left to do, mark the job as completed.',
      actions: [{ label: 'Complete job', action: { type: 'complete-job' } }],
    });
  }

  if (current?.id !== undefined) {
    const names = workerIdsOf(current).flatMap((id) => nameOf(id) ?? []).map(firstName);
    const timing = isInProgress(current) ? stepTiming(current, now, names) : null;
    if (timing && timing.tone !== 'plain') {
      const late = timing.tone === 'late';
      const who = joinNames(names);
      needs.push({
        key: 'time',
        title: late ? `Step ${index + 1} is ${timing.text}` : `Step ${index + 1} is ${timing.text.toLowerCase()}`,
        text: !who ? 'It has no worker. Choose who will finish it.' : late ? `Ask ${who} what is holding it up.` : `Ask ${who} if it will be done in time.`,
        actions: [
          who
            ? { label: `Message ${names.length > 2 ? `all ${names.length}` : who}`, action: { type: 'open-step', stepId: current.id, part: 'messages' } }
            : { label: 'Choose worker', action: { type: 'open-step', stepId: current.id, part: 'workers' } },
        ],
      });
    }
    if (currentPhotos?.before && !currentPhotos.after) {
      needs.push({
        key: 'after-photo',
        title: `Step ${index + 1} has no after photo`,
        text: 'Add it to show the finished work.',
        actions: [{ label: 'Add photo', action: { type: 'open-step', stepId: current.id, part: 'photos' } }],
      });
    }
  }

  const free = steps.flatMap((step, i) => (!isFinished(step) && !workerIdsOf(step).length && step.id !== undefined ? [{ step, i }] : []));
  // Already said above when the late step itself has nobody
  const alreadyAsked = needs.some((need) => need.key === 'time' && need.actions[0].label === 'Choose worker');
  if (free.length && !(alreadyAsked && free.length === 1)) {
    const next = free[0];
    needs.push({
      key: 'workers',
      title: free.length === 1 ? `Step ${next.i + 1} has no worker` : `${free.length} steps have no worker`,
      text: `${free.length === 1 ? 'Who should do' : 'Next is'} step ${next.i + 1}, ${next.step.name || 'no name'}${free.length === 1 ? '?' : '.'}`,
      actions: [{ label: 'Choose worker', action: { type: 'open-step', stepId: next.step.id!, part: 'workers' } }],
    });
  }

  if (hasCustomer && unreachableCustomer !== undefined) {
    needs.push({
      key: 'contact',
      title: `${unreachableCustomer || 'The customer'} has no phone or email`,
      text: 'Add one, so you and your team can reach them.',
      actions: [{ label: 'Add contact', action: { type: 'open-details', at: 'contact' } }],
    });
  }

  if (!hasAddress) {
    needs.push({
      key: 'address',
      title: 'This job has no address',
      text: 'Add it, so your team can get directions.',
      actions: [{ label: 'Add address', action: { type: 'open-details', at: 'address' } }],
    });
  }

  return needs;
}

// ── Choosing a workflow for a job without steps ──────────────────────────────

export interface WorkflowChoice {
  id: number;
  name: string;
  isDefault: boolean;
  steps: WorkflowStepResponse[];
}
/** The workflows with their steps, the default one first. `only`: the one workflow the job can still use. */
export const workflowChoices = (workflows: WorkflowResponse[], steps: WorkflowStepResponse[], defaultId?: number, only?: number): WorkflowChoice[] =>
  workflows
    .flatMap(({ id, name }) => (id === undefined || (only !== undefined && id !== only) ? [] : [{ id, name: name || 'No name', isDefault: id === defaultId, steps: steps.filter((step) => step.workflowId === id).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)) }]))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
