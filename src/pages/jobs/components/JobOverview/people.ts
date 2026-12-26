import type { WorkerResponse } from '../../../../services/api';

// Quiet enough to sit in a list, dark enough for white letters
const COLORS = ['#2F5D73', '#2F6B4F', '#7A5A2E', '#6B4F7C', '#4F5B93', '#8A4B3C'];
// Office users aren't workers, so they share a colour no worker has
const OFFICE = -1;

/** A person's own colour, the same everywhere on the job page. */
export const faceColor = (id: number) => (id < 0 ? '#4A5560' : COLORS[id % COLORS.length]);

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
