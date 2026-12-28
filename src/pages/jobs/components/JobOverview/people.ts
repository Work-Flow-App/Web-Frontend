import type { WorkerResponse } from '../../../../services/api';

// Office users aren't workers, so they share a colour no worker has
const OFFICE = -1;

export interface Person {
  name: string;
  worker?: WorkerResponse;
  /** Picks their colour */
  faceId: number;
}

/**
 * Who wrote a message or logged hours. The API sends a user id, while workers have their own ids,
 * so a worker is found by username. Anyone else (office users) keeps the username.
 */
export const personOf = (workers: WorkerResponse[], username?: string): Person => {
  const wanted = username?.toLowerCase();
  const worker = wanted ? workers.find((w) => w.username?.toLowerCase() === wanted) : undefined;
  return { name: worker?.name || username || 'Someone', worker, faceId: worker?.id ?? OFFICE };
};
