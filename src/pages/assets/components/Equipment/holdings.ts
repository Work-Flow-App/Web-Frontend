import dayjs from 'dayjs';
import type {
  AddressResponse,
  AssetAssignmentResponse,
  AssetAttachmentDto,
  AssetGroupResponse,
  AssetResponse,
  JobResponse,
  WorkerResponse,
} from '../../../../services/api';
import { formatAddress } from '../../../../utils/googleGeocoding';

/** A tool, and who or what has it. No assignment: it's here, or we don't know yet. */
export interface Tool {
  asset: AssetResponse;
  assignment?: AssetAssignmentResponse;
}

/** Somewhere tools are: a job, with a person, or another address. */
export interface Place {
  key: string;
  title: string;
  about: string;
  /** The job is over, so its tools should come back */
  finished: boolean;
  workerId?: number;
  tools: Tool[];
}

const DAY = 'day';
const CLOSED = new Set(['COMPLETED', 'CANCELLED']);
export const isOpenJob = (job: JobResponse) => !job.archived && !CLOSED.has(job.status ?? '');

/** Full days since a tool was handed out, counted the way the backend counts them. */
export const daysOut = (assignment: AssetAssignmentResponse, now = dayjs()) => Math.max(0, now.diff(dayjs(assignment.assignedAt), DAY));

export const daysLate = (assignment?: AssetAssignmentResponse, now = dayjs()) =>
  assignment?.expectedDurationDays ? Math.max(0, daysOut(assignment, now) - assignment.expectedDurationDays) : 0;

/** "5 days late", "Back Monday", "Back 2 January" */
export const dueText = (assignment: AssetAssignmentResponse, now = dayjs()) => {
  const late = daysLate(assignment, now);
  if (late > 0) return late === 1 ? '1 day late' : `${late} days late`;
  if (!assignment.expectedDurationDays) return 'No date set';
  const due = dayjs(assignment.assignedAt).add(assignment.expectedDurationDays, DAY);
  const left = due.startOf(DAY).diff(now.startOf(DAY), DAY);
  if (left <= 0) return 'Back today';
  if (left === 1) return 'Back tomorrow';
  return `Back ${due.format(left < 7 ? 'dddd' : 'D MMMM')}`;
};

/** "3 to 8 December" */
export const span = (assignment: AssetAssignmentResponse) => {
  const from = dayjs(assignment.assignedAt);
  if (!assignment.returnedAt) return `since ${from.format('D MMMM')}`;
  const to = dayjs(assignment.returnedAt);
  if (from.isSame(to, DAY)) return from.format('D MMMM');
  return `${from.format(from.isSame(to, 'month') ? 'D' : 'D MMMM')} to ${to.format('D MMMM')}`;
};
/** How long someone had a tool */
export const lengthOf = (assignment: AssetAssignmentResponse) => {
  const days = assignment.returnedAt ? dayjs(assignment.returnedAt).diff(dayjs(assignment.assignedAt), DAY) : daysOut(assignment);
  return days < 1 ? 'Under a day' : days === 1 ? '1 day' : `${days} days`;
};

export const MOST_DAYS = 999;
/** A whole number of days that can be saved, or nothing. */
export const daysFrom = (text: string) => {
  const days = Number(text);
  return Number.isInteger(days) && days >= 1 && days <= MOST_DAYS ? days : undefined;
};

const shortAddress = (address?: AddressResponse) => formatAddress(address && { street: address.street, city: address.city });
export const jobName = (job: { jobRef?: number; id?: number }) => `Job ${job.jobRef ?? job.id}`;
export const aboutJob = (job: JobResponse) => shortAddress(job.address) || job.customerName || job.clientName || '';

const joined = (names: string[]) => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** Everything that's out, sorted into places. Finished jobs first, then the latest tools. */
export const placesOf = (tools: Tool[], jobs: JobResponse[], workers: WorkerResponse[], now = dayjs()): Place[] => {
  const jobsById = new Map(jobs.map((job) => [job.id, job]));
  const names = new Map(workers.map((worker) => [worker.id, worker.name ?? 'A worker']));
  const groups = new Map<string, Tool[]>();
  for (const tool of tools) {
    const a = tool.assignment;
    const key = !a ? 'unknown' : a.jobId ? `job-${a.jobId}` : a.assignedWorkerId ? `worker-${a.assignedWorkerId}` : `other-${a.assignmentId}`;
    groups.set(key, [...(groups.get(key) ?? []), tool]);
  }

  const places = [...groups].map(([key, inside]): Place => {
    const first = inside[0].assignment;
    const holders = [...new Set(inside.map((tool) => tool.assignment?.assignedWorkerId).filter((id): id is number => id != null))];
    const base = { key, workerId: holders[0], finished: false, tools: [...inside].sort((a, b) => daysLate(b.assignment, now) - daysLate(a.assignment, now)) };
    if (!first) return { ...base, title: 'Out', about: 'We could not find who has these' };
    if (first.jobId) {
      const job = jobsById.get(first.jobId);
      const who = joined(holders.map((id) => names.get(id) ?? 'a worker'));
      return {
        ...base,
        title: jobName({ jobRef: first.jobRef ?? job?.jobRef, id: first.jobId }),
        about: [who && `With ${who}`, job && aboutJob(job)].filter(Boolean).join(', ') || shortAddress(first.address),
        finished: job !== undefined && !isOpenJob(job),
      };
    }
    if (first.assignedWorkerId) return { ...base, title: names.get(first.assignedWorkerId) ?? 'A worker', about: shortAddress(first.address) || 'Not at a job' };
    return { ...base, title: 'Somewhere else', about: shortAddress(first.address) || 'No address' };
  });

  const latest = (place: Place) => Math.max(...place.tools.map((tool) => daysLate(tool.assignment, now)));
  return places.sort((a, b) => Number(b.finished) - Number(a.finished) || latest(b) - latest(a) || a.title.localeCompare(b.title, undefined, { numeric: true }));
};

/** The job a person is most likely taking a tool to: one in progress, or else their newest. */
export const currentJobOf = (workerId: number | undefined, jobs: JobResponse[]) => {
  const own = jobs.filter((job) => isOpenJob(job) && job.assignedWorkerIds?.includes(workerId!));
  return own.find((job) => job.status === 'IN_PROGRESS') ?? own[0];
};

export const searchTools = (tools: Tool[], text: string, workers: WorkerResponse[]) => {
  const words = text.toLowerCase().split(/[\s,#]+/).filter(Boolean);
  if (words.length === 0) return tools;
  return tools.filter(({ asset, assignment }) => {
    const holder = assignment?.assignedWorkerId ? workers.find((worker) => worker.id === assignment.assignedWorkerId)?.name : '';
    const all = [asset.name, asset.assetTag, asset.serialNumber, asset.groupName, holder, assignment?.jobRef ? `job ${assignment.jobRef}` : ''].join(' ').toLowerCase();
    return words.every((word) => all.includes(word));
  });
};

/** What something is worth after some years, worked out the way the backend does it. */
export const worthAfter = (paid: number, percent: number, least: number, years: number) => Math.max(least, paid * Math.pow(1 - percent / 100, Math.max(0, years)));

export const worthOn = (asset: AssetResponse, date = dayjs()) =>
  worthAfter(asset.purchasePrice ?? 0, asset.depreciationRate ?? 0, asset.salvageValue ?? 0, date.startOf(DAY).diff(dayjs(asset.purchaseDate), DAY) / 365.25);

/** Every tool needs its own name, so a second hammer drill becomes "Hammer drill 2". */
export const freeName = (name: string, taken: string[]) => {
  const used = new Set(taken.map((other) => other.trim().toLowerCase()));
  const base = name.trim();
  if (!used.has(base.toLowerCase())) return base;
  const stem = base.replace(/ \d+$/, '');
  let next = 2;
  while (used.has(`${stem} ${next}`.toLowerCase())) next += 1;
  return `${stem} ${next}`;
};

/**
 * A picture chosen for a tool is saved under this name, so receipts are never mistaken for one.
 * A chosen icon is saved as a small picture too, as the API has no field for it: see iconIn.
 */
export const PICTURE_NAME = 'tool-picture';
const NOT_A_PICTURE = /receipt|invoice|manual|warranty|certificate/i;
// The API sends null, not nothing, for what it doesn't have, and a default value doesn't replace null
export const pictureOf = (attachments?: AssetAttachmentDto[] | null) => {
  const photos = (attachments ?? []).filter((file) => file.fileType?.startsWith('image/'));
  const chosen = photos.filter((file) => file.fileName?.startsWith(PICTURE_NAME));
  return chosen[chosen.length - 1] ?? photos.find((file) => !NOT_A_PICTURE.test(file.fileName ?? ''));
};

/** The backend finds a file by its place in storage, which is the path of its link. */
export const storageKeyOf = (fileUrl: string) => {
  try {
    const path = decodeURIComponent(new URL(fileUrl).pathname).replace(/^\//, '');
    const start = path.indexOf('companies/');
    return start < 0 ? path : path.slice(start);
  } catch {
    return fileUrl;
  }
};

/** Notes without the lines the system adds about late tools. */
export const ownNotes = (notes?: string | null) =>
  (notes ?? '')
    .split('\n')
    .filter((line) => !line.startsWith('[SYSTEM ALERT'))
    .join('\n')
    .trim();

export const groupsWithCounts = (groups: AssetGroupResponse[], assets: AssetResponse[]) =>
  groups.map((group) => ({ id: group.id!, name: group.name ?? '', count: assets.filter((asset) => asset.groupId === group.id).length }));
