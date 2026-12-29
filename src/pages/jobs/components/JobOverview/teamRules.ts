/** Who does which step, for the window that chooses a job's team. No React in here, so it can be tested on its own. */
import type { JobWorkflowStepResponse, JobWorkflowStepUpdateRequest, WorkerResponse } from '../../../../services/api';
import { toWorkerIdSet } from '../JobWorkflowStages/stepPayload';
import { isFinished, joinNames, workerIdsOf } from './jobRules';
import { firstName } from '../../../../utils/words';

/** Step id to worker ids. Finished steps are left out: who did them doesn't change any more. */
export type Team = Record<number, number[]>;

export interface TeamChange {
  stepId: number;
  add: number[];
  remove: number[];
}

export const teamOf = (steps: JobWorkflowStepResponse[]): Team =>
  Object.fromEntries(steps.flatMap((step) => (step.id === undefined || isFinished(step) ? [] : [[step.id, workerIdsOf(step)]])));

export const stepsWith = (team: Team, workerId: number): number => Object.values(team).filter((ids) => ids.includes(workerId)).length;

const withWorker = (ids: number[], workerId: number, on: boolean) => (on ? [...ids.filter((id) => id !== workerId), workerId] : ids.filter((id) => id !== workerId));

/** Every step that's left, or none when they already have them all */
export const toggleEverywhere = (team: Team, workerId: number): Team => {
  const on = stepsWith(team, workerId) < Object.keys(team).length;
  return Object.fromEntries(Object.entries(team).map(([stepId, ids]) => [stepId, withWorker(ids, workerId, on)]));
};

export const toggleOn = (team: Team, stepId: number, workerId: number): Team => ({
  ...team,
  [stepId]: withWorker(team[stepId], workerId, !team[stepId].includes(workerId)),
});

export const giveAll = (team: Team, workerIds: number[]): Team => Object.fromEntries(Object.keys(team).map((stepId) => [stepId, [...workerIds]]));

/** People already on the job first. Someone archived shows only while they are on it. */
export const peopleFor = (workers: WorkerResponse[], team: Team): WorkerResponse[] => {
  const on = new Set(Object.values(team).flat());
  const listed = workers.filter((worker) => worker.id !== undefined && (!worker.archived || on.has(worker.id)));
  return [...listed.filter(({ id }) => on.has(id!)), ...listed.filter(({ id }) => !on.has(id!))];
};

export const changesOf = (before: Team, after: Team): TeamChange[] =>
  Object.keys(before)
    .map(Number)
    .map((stepId) => ({
      stepId,
      add: after[stepId].filter((id) => !before[stepId].includes(id)),
      remove: before[stepId].filter((id) => !after[stepId].includes(id)),
    }))
    .filter(({ add, remove }) => add.length > 0 || remove.length > 0);

/**
 * The step list to send, made from the steps as they are on the server right now. The server removes
 * steps that are missing from the list, so every step is in it; only changed ones say who does them.
 */
export const stepsToSend = (latest: JobWorkflowStepResponse[], changes: TeamChange[]): JobWorkflowStepUpdateRequest[] =>
  latest.map((step) => {
    const change = changes.find(({ stepId }) => stepId === step.id);
    if (!change || isFinished(step)) return { id: step.id };
    const ids = workerIdsOf(step).filter((id) => !change.remove.includes(id));
    return { id: step.id, assignedWorkerIds: toWorkerIdSet([...ids, ...change.add]) };
  });

/** "Steps 5 and 6 have nobody." */
export const gapsText = (steps: JobWorkflowStepResponse[], team: Team): string => {
  const empty = steps.flatMap((step, index) => (step.id !== undefined && team[step.id]?.length === 0 ? [String(index + 1)] : []));
  if (!empty.length) return 'Every step has someone.';
  return empty.length === 1 ? `Step ${empty[0]} has nobody.` : `Steps ${joinNames(empty)} have nobody.`;
};

/** "Maya gets new steps. Andrew loses some steps." */
export const changesText = (changes: TeamChange[], nameOf: (id: number) => string): string => {
  const say = (ids: number[], one: string, many: string) => {
    const people = [...new Set(ids)];
    if (!people.length) return '';
    return people.length > 3 ? `${people.length} people ${many}.` : `${joinNames(people.map((id) => firstName(nameOf(id))))} ${people.length === 1 ? one : many}.`;
  };
  return [
    say(changes.flatMap(({ add }) => add), 'gets new steps', 'get new steps'),
    say(changes.flatMap(({ remove }) => remove), 'loses some steps', 'lose some steps'),
  ]
    .filter(Boolean)
    .join(' ');
};
