import { describe, expect, it } from 'vitest';
import type { JobWorkflowStepResponse } from '../../../../services/api';
import { changesOf, changesText, gapsText, giveAll, peopleFor, stepsToSend, stepsWith, teamOf, toggleEverywhere, toggleOn } from './teamRules';

const step = (id: number, status: string, ids: number[] = []) => ({ id, status, assignedWorkerIds: ids }) as unknown as JobWorkflowStepResponse;
const steps = [step(1, 'COMPLETED', [1]), step(2, 'ONGOING', [1, 2]), step(3, 'NOT_STARTED'), step(4, 'SKIPPED'), step(5, 'NOT_STARTED', [2])];
const team = teamOf(steps);
const NAMES: Record<number, string> = { 1: 'Robert Hill', 2: 'Andrew Cole', 3: 'Maya Singh', 4: 'Sam Reed' };

describe('choosing a team', () => {
  it('leaves out finished and skipped steps', () => {
    expect(team).toEqual({ 2: [1, 2], 3: [], 5: [2] });
  });

  it('gives a person every step that is left, then takes them off again', () => {
    const all = toggleEverywhere(team, 1);
    expect(stepsWith(all, 1)).toBe(3);
    expect(all[5]).toEqual([2, 1]);
    expect(stepsWith(toggleEverywhere(all, 1), 1)).toBe(0);
  });

  it('changes one person on one step, or everyone on every step', () => {
    expect(toggleOn(team, 3, 3)[3]).toEqual([3]);
    expect(toggleOn(team, 2, 1)[2]).toEqual([2]);
    expect(giveAll(team, [1, 3])).toEqual({ 2: [1, 3], 3: [1, 3], 5: [1, 3] });
  });

  it('lists people on the job first, and archived ones only while they are on it', () => {
    const workers = [{ id: 3 }, { id: 2, archived: true }, { id: 4, archived: true }, { id: 1 }];
    expect(peopleFor(workers, team).map(({ id }) => id)).toEqual([2, 1, 3]);
  });
});

describe('saving a team', () => {
  it('sends every step, so the server removes none, and people only where they changed', () => {
    const changes = changesOf(team, toggleOn(toggleOn(team, 3, 3), 2, 2));
    expect(changes).toEqual([
      { stepId: 2, add: [], remove: [2] },
      { stepId: 3, add: [3], remove: [] },
    ]);
    // Meanwhile someone put worker 4 on step 2 and added step 6
    const latest = [step(1, 'COMPLETED', [1]), step(2, 'ONGOING', [1, 2, 4]), step(3, 'NOT_STARTED'), step(4, 'SKIPPED'), step(5, 'NOT_STARTED', [2]), step(6, 'NOT_STARTED')];
    expect(stepsToSend(latest, changes)).toEqual([{ id: 1 }, { id: 2, assignedWorkerIds: [1, 4] }, { id: 3, assignedWorkerIds: [3] }, { id: 4 }, { id: 5 }, { id: 6 }]);
  });

  it('leaves a step alone that was finished meanwhile', () => {
    expect(stepsToSend([step(3, 'COMPLETED')], [{ stepId: 3, add: [3], remove: [] }])).toEqual([{ id: 3 }]);
  });

  it('has nothing to save when it is the same again', () => {
    expect(changesOf(team, toggleOn(toggleOn(team, 2, 1), 2, 1))).toEqual([]);
  });
});

describe('what it says', () => {
  it('names the steps without anyone by their number on the job', () => {
    expect(gapsText(steps, team)).toBe('Step 3 has nobody.');
    expect(gapsText(steps, giveAll(team, []))).toBe('Steps 2, 3 and 5 have nobody.');
    expect(gapsText(steps, giveAll(team, [1]))).toBe('Every step has someone.');
  });

  it('says who gains and who loses steps', () => {
    const nameOf = (id: number) => NAMES[id];
    expect(changesText(changesOf(team, toggleOn(toggleEverywhere(team, 3), 2, 2)), nameOf)).toBe('Maya gets new steps. Andrew loses some steps.');
    expect(changesText(changesOf(giveAll(team, []), giveAll(team, [1, 2, 3, 4])), nameOf)).toBe('4 people get new steps.');
    expect(changesText([], nameOf)).toBe('');
  });
});
