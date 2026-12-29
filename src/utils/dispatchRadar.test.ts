import { describe, expect, it } from 'vitest';
import type { JobResponse, WorkerResponse } from '../../workflow-api';
import type { PlaceDetails } from '../components/UI/GoogleMap/GoogleMap.types';
import {
  estimateDriveMinutes,
  getWaitingJobs,
  haversineMetres,
  offsetLocation,
  rankWorkers,
  ringRadiusMetres,
  tidyAddress,
} from './dispatchRadar';

const london = { lat: 51.5074, lng: -0.1278 };

const jobMarker = (jobId: number, lat: number, lng: number): PlaceDetails => ({
  address: `${jobId} Test Road`,
  location: { lat, lng },
  jobLocationData: { jobId, status: 'NEW', customerName: 'Mrs Patel' },
});

const workerMarker = (workerId: number, lat: number, lng: number): PlaceDetails => ({
  address: 'somewhere',
  location: { lat, lng },
  workerData: { workerId, workerName: `W${workerId}`, jobs: [] },
});

describe('distance helpers', () => {
  it('measures London to Paris at about 344 km', () => {
    const paris = { lat: 48.8566, lng: 2.3522 };
    expect(haversineMetres(london, paris) / 1000).toBeGreaterThan(340);
    expect(haversineMetres(london, paris) / 1000).toBeLessThan(348);
  });

  it('turns distance into minutes and back again', () => {
    const radius = ringRadiusMetres(20);
    expect(estimateDriveMinutes(radius)).toBe(20);
  });

  it('never returns less than one minute', () => {
    expect(estimateDriveMinutes(5)).toBe(1);
  });

  it('offsets north by the requested distance', () => {
    const north = offsetLocation(london, 1000, 0);
    expect(haversineMetres(london, north)).toBeGreaterThan(995);
    expect(haversineMetres(london, north)).toBeLessThan(1005);
  });
});

describe('getWaitingJobs', () => {
  const jobs = [
    { id: 1, status: 'NEW', assignedWorkerIds: [] },
    { id: 2, status: 'PENDING' },
    { id: 3, status: 'NEW', assignedWorkerIds: [9] },
    { id: 4, status: 'COMPLETED', assignedWorkerIds: [] },
    { id: 5, status: 'NEW', archived: true },
    { id: 6, status: 'NEW' },
  ] as JobResponse[];
  const markers = [1, 2, 3, 4, 5].map((id) => jobMarker(id, 51.5, -0.1));

  it('keeps only open, unassigned jobs that have a place on the map', () => {
    expect(getWaitingJobs(jobs, markers).map((j) => j.id)).toEqual([1, 2]);
  });

  it('carries the customer name through', () => {
    expect(getWaitingJobs(jobs, markers)[0].customerName).toBe('Mrs Patel');
  });
});

describe('rankWorkers', () => {
  const job = { id: 1, number: 1, title: 'Leak', address: 'x', location: london };
  const workers = [
    { id: 10, name: 'Near but busy' },
    { id: 11, name: 'Near and free' },
    { id: 12, name: 'Far and free' },
    { id: 13, name: 'No place yet' },
  ] as WorkerResponse[];
  const markers = [
    workerMarker(10, 51.508, -0.128),
    workerMarker(11, 51.512, -0.13),
    workerMarker(12, 51.6, -0.3),
  ];
  const jobs = [{ id: 50, status: 'IN_PROGRESS', assignedWorkerIds: [10] }] as JobResponse[];

  it('puts free workers first, nearest first, and unknown places last', () => {
    expect(rankWorkers(job, workers, markers, jobs).map((c) => c.workerId)).toEqual([11, 12, 10, 13]);
  });

  it('marks who is busy and gives minutes only when the place is known', () => {
    const ranked = rankWorkers(job, workers, markers, jobs);
    expect(ranked.find((c) => c.workerId === 10)?.busyNow).toBe(true);
    expect(ranked.find((c) => c.workerId === 13)?.minutes).toBeUndefined();
    expect(ranked[0].minutes).toBeGreaterThanOrEqual(1);
  });
});

describe('tidyAddress', () => {
  it('drops parts that an earlier part already says', () => {
    expect(
      tidyAddress('Dalweb Estate, Gravel Ln, Banks, Southport PR9 8DE, UK, Banks, England, PR9 8DE, United Kingdom')
    ).toBe('Dalweb Estate, Gravel Ln, Banks, Southport PR9 8DE, UK, England');
  });

  it('leaves a clean address alone', () => {
    expect(tidyAddress('12 Elm Road, Southport, PR9 8DE')).toBe('12 Elm Road, Southport, PR9 8DE');
  });
});
