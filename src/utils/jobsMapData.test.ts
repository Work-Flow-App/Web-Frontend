import { describe, expect, it } from 'vitest';
import type { JobResponse } from '../services/api';
import { STATUS_LABELS } from '../components/UI/GoogleMap/GoogleMapConst';
import { buildMapJobs, findJobsMissingFromMap, matchesFilter, matchesSearch, type MapJob } from '../pages/assets/components/MapsList/JobsMap/jobsMapData';

const job = (id: number, status: string, needsWorker = false): MapJob => ({
  id,
  number: id,
  title: `Job ${id}`,
  status,
  location: { lat: 0, lng: 0 },
  address: '',
  needsWorker,
});

describe('jobs map filters', () => {
  const jobs = Object.keys(STATUS_LABELS).map((status, i) => job(i + 1, status, status === 'NEW'));

  it('puts every job under exactly one status', () => {
    const perStatus = Object.keys(STATUS_LABELS).map((s) => jobs.filter((j) => matchesFilter(j, s)).length);
    expect(perStatus).toEqual([1, 1, 1, 1, 1]);
    expect(jobs.filter((j) => matchesFilter(j, 'ALL'))).toHaveLength(5);
    expect(jobs.filter((j) => matchesFilter(j, 'NEEDS_WORKER')).map((j) => j.id)).toEqual([1]);
  });

  it('finds jobs that could not be placed, but not archived ones', () => {
    expect(findJobsMissingFromMap([{ id: 1 }, { id: 9 }, { id: 10, archived: true }], jobs).map((j) => j.id)).toEqual([9]);
  });

  it('needs a worker on any open job without one, also in progress', () => {
    const pin = (jobId: number, workerName?: string) => ({ name: '', address: '', location: { lat: 1, lng: 1 }, jobLocationData: { jobId, status: 'IN_PROGRESS', workerName } });
    const all = [{ id: 1, status: 'IN_PROGRESS' }, { id: 2, status: 'IN_PROGRESS', assignedWorkerIds: [4] }] as JobResponse[];
    expect(buildMapJobs(all, [pin(1), pin(2)]).map((one) => one.needsWorker)).toEqual([true, false]);
    // The dashboard's map only has the pins
    expect(buildMapJobs([], [pin(1), pin(2, 'Robert')]).map((one) => one.needsWorker)).toEqual([true, false]);
  });

  it('shows and searches the company job number, not the internal id', () => {
    const [mapJob] = buildMapJobs(
      [{ id: 812, jobRef: 15 }],
      [{ name: '', address: '', location: { lat: 1, lng: 1 }, jobLocationData: { jobId: 812, status: 'NEW' } }]
    );
    expect(mapJob).toMatchObject({ id: 812, number: 15, title: 'Job #15' });
    expect(matchesSearch(mapJob, '15')).toBe(true);
    expect(matchesSearch(mapJob, '812')).toBe(false);
  });
});
