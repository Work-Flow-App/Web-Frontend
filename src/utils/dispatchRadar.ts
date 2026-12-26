import type { JobResponse, WorkerResponse } from '../../workflow-api';
import type { Location, PlaceDetails } from '../components/UI/GoogleMap/GoogleMap.types';

/**
 * Dispatch radar maths. Everything here is an estimate from straight-line
 * distance, so showing it costs nothing (no Google Directions calls) and
 * needs no worker tracking: a worker "is" at their current or last job.
 */

/** Average speed for mixed UK town and road driving. */
export const DRIVE_MPH = 20;
/** Roads are longer than the straight line between two points. */
export const ROAD_FACTOR = 1.3;
export const RING_MINUTES = [10, 20, 30] as const;

const METRES_PER_MILE = 1609.344;
const METRES_PER_SECOND = DRIVE_MPH * 0.44704;
const EARTH_RADIUS_M = 6371000;

/** Jobs in these statuses can still be given to someone. */
const OPEN_STATUSES = new Set(['NEW', 'PENDING']);

export const haversineMetres = (a: Location, b: Location): number => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** Estimated drive time in whole minutes, at least 1. */
export const estimateDriveMinutes = (straightLineMetres: number): number =>
  Math.max(1, Math.round((straightLineMetres * ROAD_FACTOR) / METRES_PER_SECOND / 60));

/** Straight-line radius, in metres, that is about `minutes` of driving. */
export const ringRadiusMetres = (minutes: number): number => (minutes * 60 * METRES_PER_SECOND) / ROAD_FACTOR;

export const formatMiles = (metres: number): string => {
  const miles = metres / METRES_PER_MILE;
  return `${miles < 10 ? miles.toFixed(1) : Math.round(miles)} mi`;
};

/** A point `metres` away from `from` in the given compass direction (rough, fine at town scale). */
export const offsetLocation = (from: Location, metres: number, bearingDeg: number): Location => {
  const rad = (bearingDeg * Math.PI) / 180;
  const dLat = (metres * Math.cos(rad)) / 111320;
  const dLng = (metres * Math.sin(rad)) / (111320 * Math.cos((from.lat * Math.PI) / 180));
  return { lat: from.lat + dLat, lng: from.lng + dLng };
};

/**
 * Some jobs store the whole formatted address in the street field and then add the
 * town, postcode and country again. This drops parts that an earlier part already says.
 */
export const tidyAddress = (address: string): string => {
  const normalise = (part: string) => part.trim().toLowerCase().replace(/^united kingdom$/, 'uk');
  const kept: string[] = [];
  address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .forEach((part) => {
      const norm = normalise(part);
      if (kept.some((k) => normalise(k).includes(norm))) return;
      kept.push(part);
    });
  return kept.join(', ');
};

export interface WaitingJob {
  id: number;
  /** The company's own job number, as shown in the Jobs list */
  number: number;
  title: string;
  customerName?: string;
  address: string;
  location: Location;
}

/** Open jobs nobody is assigned to, that have a place on the map. */
export const getWaitingJobs = (jobs: JobResponse[], jobMarkers: PlaceDetails[]): WaitingJob[] => {
  const markerByJob = new Map<number, PlaceDetails>();
  jobMarkers.forEach((m) => {
    if (m.jobLocationData) markerByJob.set(m.jobLocationData.jobId, m);
  });

  const waiting: WaitingJob[] = [];
  jobs.forEach((job) => {
    if (job.id == null || job.archived) return;
    if (!OPEN_STATUSES.has(job.status ?? '')) return;
    if ((job.assignedWorkerIds ?? []).length > 0) return;
    const marker = markerByJob.get(job.id);
    if (!marker) return;
    waiting.push({
      id: job.id,
      number: job.jobRef ?? job.id,
      title: job.templateName || `Job #${job.jobRef ?? job.id}`,
      customerName: marker.jobLocationData?.customerName ?? marker.jobLocationData?.clientName,
      address: tidyAddress(marker.address),
      location: marker.location,
    });
  });
  return waiting;
};

export interface WorkerCandidate {
  workerId: number;
  name: string;
  /** Where they are taken to be: their current or last job. Missing when they have no job with a place. */
  location?: Location;
  busyNow: boolean;
  distanceMetres?: number;
  minutes?: number;
}

/**
 * Everyone who could take the job, nearest first. Free workers come before busy
 * ones, and anyone without a known place goes last.
 */
export const rankWorkers = (
  job: WaitingJob,
  workers: WorkerResponse[],
  workerMarkers: PlaceDetails[],
  jobs: JobResponse[]
): WorkerCandidate[] => {
  const locationByWorker = new Map<number, Location>();
  workerMarkers.forEach((m) => {
    if (m.workerData) locationByWorker.set(m.workerData.workerId, m.location);
  });

  const busy = new Set<number>();
  jobs.forEach((j) => {
    if (j.status === 'IN_PROGRESS') (j.assignedWorkerIds ?? []).forEach((id) => busy.add(id));
  });

  const candidates: WorkerCandidate[] = [];
  workers.forEach((w) => {
    if (w.id == null) return;
    const location = locationByWorker.get(w.id);
    const distanceMetres = location ? haversineMetres(location, job.location) : undefined;
    candidates.push({
      workerId: w.id,
      name: w.name || `Worker ${w.id}`,
      location,
      busyNow: busy.has(w.id),
      distanceMetres,
      minutes: distanceMetres != null ? estimateDriveMinutes(distanceMetres) : undefined,
    });
  });

  return candidates.sort((a, b) => {
    const aKnown = a.distanceMetres != null;
    const bKnown = b.distanceMetres != null;
    if (aKnown !== bKnown) return aKnown ? -1 : 1;
    if (a.busyNow !== b.busyNow) return a.busyNow ? 1 : -1;
    return (a.distanceMetres ?? 0) - (b.distanceMetres ?? 0);
  });
};
