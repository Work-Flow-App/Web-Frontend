import { describe, expect, it } from 'vitest';
import { hasNobody, isOpenJob } from './openJobs';

describe('open jobs', () => {
  it('counts every job that still has to be done, also one in progress', () => {
    expect((['NEW', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const).map((status) => isOpenJob({ status }))).toEqual([true, true, true, false, false]);
    expect(isOpenJob({ status: 'NEW', archived: true })).toBe(false);
  });
  it('has nobody when no step has a worker', () => {
    expect([hasNobody({}), hasNobody({ assignedWorkerIds: [] }), hasNobody({ assignedWorkerIds: [3] })]).toEqual([true, true, false]);
  });
});
