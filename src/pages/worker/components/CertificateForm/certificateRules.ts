/** The rules behind adding a certificate. No React in here, so every rule can be tested on its own. */
import dayjs from 'dayjs';
import { CertificateType } from '../../../../services/api/certificate';
import type { CertificateResponse, WorkerResponse } from '../../../../services/api';

const DAY = 'YYYY-MM-DD';
const OLDEST_YEAR = 1950;
const MB = 1024 * 1024;
const MOST_MB = 15;

/** The database keeps no more than this */
export const LONGEST = { name: 150, kind: 100, by: 150 };

export interface CertificateAnswers {
  type: CertificateType;
  /** What it is when the type is Other */
  kind: string;
  name: string;
  /** Who gave it */
  by: string;
  /** Dates are "YYYY-MM-DD", or empty */
  start: string;
  end: string;
  /** How long it lasts, when that was chosen and not a date. 0: it never ends. */
  years: number | null;
}

export const NO_ANSWERS: CertificateAnswers = { type: CertificateType.License, kind: '', name: '', by: '', start: '', end: '', years: null };

export const answersOf = (certificate: CertificateResponse): CertificateAnswers => ({
  type: certificate.type,
  kind: certificate.customTypeLabel ?? '',
  name: certificate.name ?? '',
  by: certificate.issuingAuthority ?? '',
  start: certificate.issueDate ?? '',
  end: certificate.expiryDate ?? '',
  years: null,
});

/** A whole date. While a year is typed the browser already sends 0002 and 0020. */
export const isRealDate = (date: string) => dayjs(date).isValid() && dayjs(date).year() >= OLDEST_YEAR;

const endAfter = (years: number, start: string, today: dayjs.Dayjs) => (years ? (isRealDate(start) ? dayjs(start) : today).add(years, 'year').format(DAY) : '');

export const withYears = (now: CertificateAnswers, years: number, today = dayjs()): CertificateAnswers => ({ ...now, years, end: endAfter(years, now.start, today) });
/** "2 years" keeps meaning 2 years when the start date changes */
export const withStart = (now: CertificateAnswers, start: string, today = dayjs()): CertificateAnswers => ({ ...now, start, end: now.years ? endAfter(now.years, start, today) : now.end });
export const withEnd = (now: CertificateAnswers, end: string): CertificateAnswers => ({ ...now, end, years: null });

/** "26 December 2028" */
export const longDate = (date: string) => dayjs(date).format('D MMMM YYYY');

export const fileProblem = (file: File): string => {
  if (!file.size) return 'That file is empty.';
  return file.size > MOST_MB * MB ? `That file is too big. The most is ${MOST_MB} MB.` : '';
};

export type Part = 'worker' | 'file' | 'name' | 'kind' | 'dates';
export interface Need {
  part: Part;
  text: string;
}

interface Given {
  answers: CertificateAnswers;
  /** False when it still has to be chosen */
  hasWorker: boolean;
  hasFile: boolean;
  /** The certificate being changed */
  before?: CertificateResponse;
}

/** The next thing to do before it can be saved, in the order of the page. Nothing when it's ready. */
export const nextNeed = ({ answers, hasWorker, hasFile, before }: Given): Need | null => {
  if (!hasWorker) return { part: 'worker', text: 'Choose a worker' };
  if (!hasFile) return { part: 'file', text: 'Add the file' };
  if (answers.type === CertificateType.Other && !answers.kind.trim()) return { part: 'kind', text: 'Say what kind it is' };
  if (!answers.name.trim()) return { part: 'name', text: 'Give it a name' };
  if ([answers.start, answers.end].some((date) => date && !isRealDate(date))) return { part: 'dates', text: 'Check the year' };
  if (answers.start && answers.end && answers.end < answers.start) return { part: 'dates', text: 'It ends before it starts' };
  // The API keeps the old date when none is sent
  if (before && ((before.expiryDate && !answers.end) || (before.issueDate && !answers.start))) return { part: 'dates', text: 'Fill in the date' };
  return null;
};

/** Workers who still work here, by name. Two with the same name also show their email, so nobody gets someone else's certificate. */
export const peopleOf = (workers: WorkerResponse[]) => {
  const nameOf = (worker: WorkerResponse) => worker.name?.trim() || worker.email || `Worker ${worker.id}`;
  const here = workers.filter((worker) => worker.id != null && !worker.archived);
  const times = new Map<string, number>();
  here.forEach((worker) => times.set(nameOf(worker), (times.get(nameOf(worker)) ?? 0) + 1));
  return here
    .map((worker) => {
      const name = nameOf(worker);
      const twin = times.get(name)! > 1;
      return { id: worker.id!, name, worker, about: twin ? (worker.email && worker.email !== name ? worker.email : `Number ${worker.id}`) : '' };
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);
};
export type Person = ReturnType<typeof peopleOf>[number];
