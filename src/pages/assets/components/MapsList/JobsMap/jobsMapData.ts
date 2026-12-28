import { hasNobody, isOpenJob } from '../../../../../utils/openJobs';
import type { JobResponse, JobWorkflowResponse } from '../../../../../services/api';
import type { Location, PlaceDetails } from '../../../../../components/UI/GoogleMap/GoogleMap.types';
import { tidyAddress } from '../../../../../utils/dispatchRadar';

/** Everything, the open jobs nobody is on, or one job status (e.g. "PENDING"). */
export type MapFilter = 'ALL' | 'NEEDS_WORKER' | (string & {});

export interface JobProgress {
  done: number;
  total: number;
  /** Name of the first step that is not finished yet. */
  currentStep?: string;
}

export interface MapJob {
  id: number;
  /** The company's own job number, as shown in the Jobs list. The id is only for links. */
  number: number;
  title: string;
  status: string;
  location: Location;
  address: string;
  customerName?: string;
  workerName?: string;
  scheduledTime?: string;
  needsWorker: boolean;
  progress?: JobProgress;
}

const FINISHED_STEP = new Set(['COMPLETED', 'SKIPPED']);

/** How far along each job is, from its workflow steps. */
export const buildProgressMap = (workflows: JobWorkflowResponse[]): Map<number, JobProgress> => {
  const result = new Map<number, JobProgress>();
  workflows.forEach((w) => {
    if (w.jobId == null) return;
    const steps = [...(w.steps ?? [])].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
    if (steps.length === 0) return;
    const next = steps.find((st) => !FINISHED_STEP.has(st.status ?? ''));
    result.set(w.jobId, {
      done: steps.filter((st) => FINISHED_STEP.has(st.status ?? '')).length,
      total: steps.length,
      currentStep: next?.name,
    });
  });
  return result;
};

export const buildMapJobs = (
  jobs: JobResponse[],
  jobMarkers: PlaceDetails[],
  progress: Map<number, JobProgress> = new Map()
): MapJob[] => {
  const jobById = new Map<number, JobResponse>();
  jobs.forEach((j) => {
    if (j.id != null) jobById.set(j.id, j);
  });

  const result: MapJob[] = [];
  jobMarkers.forEach((m) => {
    const data = m.jobLocationData;
    if (!data) return;
    const job = jobById.get(data.jobId);
    if (job?.archived) return;
    const status = data.status || job?.status || '';
    const number = job?.jobRef ?? data.jobRef ?? data.jobId;
    // The dashboard's small map has no jobs of its own, only what is on the pin
    const nobody = job ? hasNobody(job) : !data.workerName;
    result.push({
      id: data.jobId,
      number,
      title: job?.templateName || data.templateName || `Job #${number}`,
      status,
      location: m.location,
      address: tidyAddress(m.address),
      customerName: data.customerName ?? data.clientName,
      workerName: data.workerName,
      scheduledTime: data.scheduledTime,
      needsWorker: nobody && isOpenJob({ status: status as JobResponse['status'] }),
      progress: progress.get(data.jobId),
    });
  });
  return result;
};

export const matchesFilter = (job: MapJob, filter: MapFilter): boolean => {
  if (filter === 'ALL') return true;
  if (filter === 'NEEDS_WORKER') return job.needsWorker;
  return job.status === filter;
};

/** Jobs that can't be drawn because they have no address, or one Google can't find. */
export const findJobsMissingFromMap = (jobs: JobResponse[], mapJobs: MapJob[]): JobResponse[] => {
  const onMap = new Set(mapJobs.map((j) => j.id));
  return jobs.filter((j) => !j.archived && j.id != null && !onMap.has(j.id));
};

export const matchesSearch = (job: MapJob, query: string): boolean => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [String(job.number), job.title, job.address, job.customerName, job.workerName]
    .filter(Boolean)
    .some((v) => String(v).toLowerCase().includes(q));
};

export const directionsUrl = (location: Location): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
