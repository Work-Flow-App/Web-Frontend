import type { JobResponse } from '../services/api';

/** Still to do: not finished, not cancelled and not put away. */
export const isOpenJob = (job: Pick<JobResponse, 'status' | 'archived'>) => job.status !== 'COMPLETED' && job.status !== 'CANCELLED' && !job.archived;

/**
 * Nobody is on any step of the job. The dashboard, the jobs list and the map all count with this,
 * so the same data gives the same number. It needs no steps, which would be a request of their own.
 */
export const hasNobody = (job: Pick<JobResponse, 'assignedWorkerIds'>) => !job.assignedWorkerIds?.length;
