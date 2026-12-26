import { describe, expect, it } from 'vitest';
import type { JobWorkflowStepResponse } from '../../../../services/api';
import {
  buildNeeds,
  canMoveStep,
  currentStepIndex,
  formatAllowed,
  joinTime,
  splitTime,
  formatWorked,
  joinNames,
  moveStep,
  orderChanges,
  sortSteps,
  stepTiming,
  type NeedsInput,
  workflowChoices,
} from './jobRules';

const NOW = new Date(2026, 11, 22, 14, 0).getTime();
const DAY = 24 * 60;
const daysAgo = (days: number) => new Date(NOW - days * DAY * 60_000).toISOString();

const step = (id: number, over: Partial<Record<keyof JobWorkflowStepResponse, unknown>> = {}) =>
  ({ id, name: `Step ${id}`, orderIndex: id, status: 'NOT_STARTED', assignedWorkerIds: [1], ...over }) as unknown as JobWorkflowStepResponse;

const names: Record<number, string> = { 1: 'Robert Hill', 2: 'Andrew', 3: 'Maya' };

const input = (over: Partial<NeedsInput> = {}): NeedsInput => ({
  steps: [step(1)],
  now: NOW,
  nameOf: (id) => names[id],
  hasCustomer: true,
  hasClient: true,
  hasAddress: true,
  jobClosed: false,
  ...over,
});
const keys = (over: Partial<NeedsInput> = {}) => buildNeeds(input(over)).map((need) => need.key);

describe('which step is current', () => {
  it('is the started step, even when an earlier one was never started', () => {
    expect(currentStepIndex([step(1), step(2, { status: 'ONGOING' }), step(3)])).toBe(1);
  });
  it('is the first unfinished step when nothing has started', () => {
    expect(currentStepIndex([step(1, { status: 'COMPLETED' }), step(2, { status: 'SKIPPED' }), step(3)])).toBe(2);
  });
  it('is none when every step is done or skipped', () => {
    expect(currentStepIndex([step(1, { status: 'COMPLETED' }), step(2, { status: 'SKIPPED' })])).toBe(-1);
  });
});

describe('moving steps', () => {
  const steps = [step(1, { status: 'COMPLETED' }), step(2, { status: 'STARTED' }), step(3), step(4), step(5)];
  it('only allows steps that have not started', () => {
    expect(steps.map((_, i) => canMoveStep(steps, i))).toEqual([false, false, true, true, true]);
  });
  it('moves a step and lists only the places that changed', () => {
    const moved = moveStep(steps, 4, 2);
    expect(moved.map((s) => s.id)).toEqual([1, 2, 5, 3, 4]);
    expect(orderChanges(moved)).toEqual([
      { id: 5, orderIndex: 3 },
      { id: 3, orderIndex: 4 },
      { id: 4, orderIndex: 5 },
    ]);
  });
  it('never lets a step jump in front of one that has started', () => {
    expect(moveStep(steps, 4, 1)).toBe(steps);
  });
  it('sorts by saved place without changing the original list', () => {
    const mixed = [step(2), step(1)];
    expect(sortSteps(mixed).map((s) => s.id)).toEqual([1, 2]);
    expect(mixed.map((s) => s.id)).toEqual([2, 1]);
  });
});

describe('what a step says about its time', () => {
  const started = (days: number, maxDays?: number) =>
    step(1, { status: 'STARTED', startedAt: daysAgo(days), maximumDurationMinutes: maxDays && maxDays * DAY });
  it.each([
    [started(1, 3), 'Due in 2 days', 'plain'],
    [started(2, 3), 'Due tomorrow', 'soon'],
    [started(3, 3.1), 'Due today', 'soon'],
    [started(5, 3), '2 days late', 'late'],
    [started(3.1, 3), '2 hours late', 'late'],
    [started(5), 'In progress', 'plain'],
    [step(1, { status: 'SKIPPED' }), 'Skipped', 'plain'],
  ])('%#: %s', (value, text, tone) => {
    expect(stepTiming(value as JobWorkflowStepResponse, NOW, ['Robert'])).toEqual({ text, tone });
  });
  it('remembers that a finished step was late', () => {
    const done = { status: 'COMPLETED', startedAt: daysAgo(6), maximumDurationMinutes: 2 * DAY };
    expect(stepTiming(step(1, { ...done, completedAt: daysAgo(1) }), NOW, []).text).toBe('Done, 3 days late');
    expect(stepTiming(step(1, { ...done, completedAt: daysAgo(5) }), NOW, []).text).toBe('Done');
  });
  it('shows who is on a step that has not started', () => {
    expect(stepTiming(step(1), NOW, ['Robert', 'Andrew']).text).toBe('Robert and Andrew');
    expect(stepTiming(step(1), NOW, ['Robert', 'Andrew', 'Maya']).text).toBe('3 workers');
    expect(stepTiming(step(1), NOW, []).text).toBe('No worker yet');
  });
});

describe('what needs doing', () => {
  it('is nothing when the job is in order', () => {
    expect(keys()).toEqual([]);
  });
  it('puts a missing customer and client before everything else', () => {
    const late = step(1, { status: 'STARTED', startedAt: daysAgo(5), maximumDurationMinutes: DAY });
    const needs = buildNeeds(input({ hasCustomer: false, hasClient: false, steps: [late] }));
    expect(needs.map((n) => n.key)).toEqual(['party', 'time']);
    expect(needs[0].actions.map((a) => a.action.type)).toEqual(['add-customer', 'add-client']);
  });
  it('asks only for the customer when the job has a client', () => {
    const [need] = buildNeeds(input({ hasCustomer: false }));
    expect(need.title).toBe('This job has no customer');
    expect(need.actions).toHaveLength(1);
  });
  it('does not nag about a client when there is a customer', () => {
    expect(keys({ hasClient: false })).toEqual([]);
  });
  it('asks the workers on a step that is due or late', () => {
    const due = step(1, { status: 'STARTED', startedAt: daysAgo(2), maximumDurationMinutes: 3 * DAY, assignedWorkerIds: [2, 1] });
    const [need] = buildNeeds(input({ steps: [due] }));
    expect(need.title).toBe('Step 1 is due tomorrow');
    expect(need.actions[0].label).toBe('Message Andrew and Robert');
  });
  it('asks for a worker once when the late step has nobody', () => {
    const late = step(1, { status: 'STARTED', startedAt: daysAgo(5), maximumDurationMinutes: DAY, assignedWorkerIds: [] });
    expect(keys({ steps: [late] })).toEqual(['time']);
    expect(keys({ steps: [late, step(2, { assignedWorkerIds: [] })] })).toEqual(['time', 'workers']);
  });
  it('ignores finished steps when looking for steps with no worker', () => {
    const steps = [step(1, { status: 'COMPLETED', assignedWorkerIds: [] }), step(2), step(3, { assignedWorkerIds: undefined })];
    expect(buildNeeds(input({ steps }))[0].title).toBe('Step 3 has no worker');
  });
  it('asks for an after photo only once there is a before photo', () => {
    expect(keys({ currentPhotos: { before: true, after: false } })).toEqual(['after-photo']);
    expect(keys({ currentPhotos: { before: false, after: false } })).toEqual([]);
    expect(keys({ currentPhotos: undefined })).toEqual([]);
  });
  it('offers to complete the job when every step is finished', () => {
    expect(keys({ steps: [step(1, { status: 'COMPLETED' })] })).toEqual(['finished']);
    expect(keys({ steps: [] })).toEqual([]);
  });
  it('mentions missing contact details and address last', () => {
    expect(keys({ unreachableCustomer: 'Priya Shah', hasAddress: false })).toEqual(['contact', 'address']);
  });
  it('stays quiet on a completed or cancelled job', () => {
    expect(keys({ jobClosed: true, hasCustomer: false, hasClient: false, hasAddress: false })).toEqual([]);
  });
});

describe('wording', () => {
  it('writes time worked and time allowed in words', () => {
    expect(formatWorked(45)).toBe('45 minutes');
    expect(formatWorked(60)).toBe('1 hour');
    expect(formatWorked(270)).toBe('4 hours 30 minutes');
    expect(formatAllowed(DAY)).toBe('1 day');
    expect(formatAllowed(2 * DAY + 120)).toBe('2 days 2 hours');
    expect(formatAllowed(undefined)).toBe('');
  });
  it('joins names naturally', () => {
    expect(joinNames(['Robert'])).toBe('Robert');
    expect(joinNames(['Robert', 'Andrew', 'Maya'])).toBe('Robert, Andrew and Maya');
  });
});

describe('choosing a workflow', () => {
  const flows = [{ id: 1, name: 'Boiler' }, { id: 2, name: '' }, { id: 3, name: 'Quote' }, { name: 'No id' }];
  const steps = [{ id: 12, workflowId: 1, orderIndex: 2 }, { id: 11, workflowId: 1, orderIndex: 1 }, { id: 31, workflowId: 3, orderIndex: 1 }];
  it('puts the default first and the steps in order', () => {
    const choices = workflowChoices(flows, steps, 3);
    expect(choices.map(({ id, name, isDefault }) => [id, name, isDefault])).toEqual([[3, 'Quote', true], [1, 'Boiler', false], [2, 'No name', false]]);
    expect(choices[1].steps.map(({ id }) => id)).toEqual([11, 12]);
    expect(choices[2].steps).toEqual([]);
  });
  it('offers only the one the job already has', () => expect(workflowChoices(flows, steps, 3, 1).map(({ id }) => id)).toEqual([1]));
});

describe('how long a step may take', () => {
  it('does not round half an hour up to an hour', () => expect([undefined, 10, 30, 60, 90, 1440, 1500, 2879].map(formatAllowed)).toEqual(['', '10 minutes', '30 minutes', '1 hour', '1 hour 30 minutes', '1 day', '1 day 1 hour', '2 days']));
});

describe('typing a time', () => {
  it('gives back exactly what was saved', () => {
    for (const minutes of [0, 10, 30, 60, 90, 1440, 1500, 4335]) expect(joinTime(splitTime(minutes))).toBe(minutes);
    expect(splitTime(90)).toEqual({ days: '', hours: '1', minutes: '30' });
    expect(splitTime(undefined)).toEqual({ days: '', hours: '', minutes: '' });
  });
});
