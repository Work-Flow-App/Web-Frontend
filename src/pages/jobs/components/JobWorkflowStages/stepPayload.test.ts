import { describe, it, expect } from 'vitest';
import { buildAddStepPayload, toWorkerIdSet, type AddStepFormValues } from './stepPayload';

const form = (overrides: Partial<AddStepFormValues> = {}): AddStepFormValues => ({
  name: 'Site inspection',
  description: '',
  expectedDays: '',
  expectedHours: '',
  maxDays: '',
  maxHours: '',
  workerIds: [],
  ...overrides,
});

// What axios puts on the wire.
const sent = (value: unknown) => JSON.parse(JSON.stringify(value));

describe('toWorkerIdSet', () => {
  it('serializes as a JSON array, not as {} like a real Set', () => {
    expect(JSON.stringify({ ids: toWorkerIdSet([3, 5]) })).toBe('{"ids":[3,5]}');
  });

  it('drops duplicate IDs', () => {
    expect(sent(toWorkerIdSet([3, 5, 3]))).toEqual([3, 5]);
  });
});

describe('buildAddStepPayload', () => {
  it('sends the selected workers as an array of IDs', () => {
    expect(sent(buildAddStepPayload(form({ workerIds: [3, 5] }), 5))).toEqual({
      name: 'Site inspection',
      orderIndex: 5,
      assignedWorkerIds: [3, 5],
    });
  });

  it('leaves workers out when none are selected', () => {
    expect(sent(buildAddStepPayload(form(), 1))).toEqual({ name: 'Site inspection', orderIndex: 1 });
  });

  it('trims text and converts days and hours to minutes', () => {
    const payload = buildAddStepPayload(
      form({
        name: '  Fit boiler  ',
        description: '  Bring the flue kit  ',
        expectedDays: '1',
        expectedHours: '2',
        maxHours: 30,
      }),
      2
    );
    expect(payload).toMatchObject({
      name: 'Fit boiler',
      description: 'Bring the flue kit',
      expectedDurationMinutes: 26 * 60,
      maximumDurationMinutes: 30 * 60,
    });
  });

  it('leaves out blank descriptions and zero durations', () => {
    const payload = buildAddStepPayload(form({ description: '   ', expectedDays: 0, maxHours: '0' }), 1);
    expect(payload.description).toBeUndefined();
    expect(payload.expectedDurationMinutes).toBeUndefined();
    expect(payload.maximumDurationMinutes).toBeUndefined();
  });
});
