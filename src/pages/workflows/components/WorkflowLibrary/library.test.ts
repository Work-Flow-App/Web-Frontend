import { describe, expect, it } from 'vitest';
import { aboutWorkflow, findWorkflows, workflowsWithSteps } from './library';

const nothing = null as unknown as undefined;
const all = workflowsWithSteps(
  [{ id: 2, name: 'Kitchen fit', description: nothing }, { id: 1, name: 'Boiler service', description: 'Once a year' }, { id: 3, name: 'Empty' }],
  [
    { id: 11, workflowId: 2, name: 'Take photos', orderIndex: 2, expectedDurationMinutes: 1440 },
    { id: 10, workflowId: 2, name: 'Visit', orderIndex: 1, expectedDurationMinutes: nothing },
    { id: 12, workflowId: 99, name: 'Put away long ago', orderIndex: 1 },
  ]
);

describe('library', () => {
  it('gives each workflow its own steps in order', () => {
    expect(all.map((workflow) => [workflow.name, workflow.note, workflow.steps.map((step) => step.name)])).toEqual([
      ['Boiler service', 'Once a year', []],
      ['Empty', '', []],
      ['Kitchen fit', '', ['Visit', 'Take photos']],
    ]);
    expect(all.map(aboutWorkflow)).toEqual(['No steps yet', 'No steps yet', '2 steps, 1 day']);
  });

  it('finds by name, note or step', () => {
    const names = (text: string) => findWorkflows(all, text).map((workflow) => workflow.name);
    expect(names('KITCHEN')).toEqual(['Kitchen fit']);
    expect(names('photos take')).toEqual(['Kitchen fit']);
    expect(names('year')).toEqual(['Boiler service']);
    expect(names('long ago')).toEqual([]);
    expect(names(' ')).toHaveLength(3);
  });
});
