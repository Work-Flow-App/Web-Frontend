/**
 * Turns the server's log ("Status changed from NOT_STARTED to STARTED") into sentences about
 * people ("Andrew started this step"). No React in here, so it can be tested on its own.
 */
import type { StepActivityResponse, StepTimelineItemResponse, StepVisitLogResponse } from '../../../../services/api';
import { htmlToPlainText } from '../../../../utils/htmlToPlainText';
import { AFTER_PHOTO, BEFORE_PHOTO } from '../BeforeAfterPhotos/BeforeAfterPhotos.utils';
import { isFormatted } from '../JobMessages/messages';
import { formatWorked, joinNames } from '../JobOverview/jobRules';

export type LogKind = 'progress' | 'message' | 'file' | 'hours' | 'change';

export const KIND_NAMES: Record<LogKind, string> = {
  progress: 'Progress',
  message: 'Messages',
  file: 'Photos and files',
  hours: 'Hours',
  change: 'Changes',
};

export type LogIcon = 'start' | 'done' | 'message' | 'photo' | 'file' | 'hours' | 'change' | 'late';

export interface LogEntry {
  key: string;
  kind: LogKind;
  icon: LogIcon;
  time: string;
  actorId?: number;
  actorUsername?: string;
  /** The step it's about; several when one line stands for more than one */
  stepIds: number[];
  /** What they did, said after their name; the whole sentence when nobody did it */
  text: string;
  /** Said under it, in grey */
  detail?: string;
  /** What someone wrote */
  quote?: string;
  /** The photo or file, when it's still there */
  file?: StepTimelineItemResponse;
}

export interface StepLog {
  stepId: number;
  activity: StepActivityResponse[];
  /** Messages and files as they are now */
  timeline: StepTimelineItemResponse[];
  visits: StepVisitLogResponse[];
}

const ms = (iso?: string) => (iso ? new Date(iso).getTime() : 0);
/** The log line and the thing it's about are saved moments apart */
const NEAR = 20_000;
/** Changes made in one go, such as giving a step to two people */
const TOGETHER = 60_000;

const STATUS_WORDS: Record<string, [string, LogIcon]> = {
  STARTED: ['started this step', 'start'],
  ONGOING: ['is working on this step', 'start'],
  COMPLETED: ['finished this step', 'done'],
  SKIPPED: ['skipped this step', 'change'],
  NOT_STARTED: ['set this step back to not started', 'change'],
};

const UPDATE_WORDS: Record<string, string> = {
  'Updated step name': 'renamed this step',
  'Updated step description': 'changed the instructions',
  'Updated step expected duration': 'changed the planned time',
  'Updated step maximum duration': 'changed the deadline',
};

type Said = Pick<LogEntry, 'kind' | 'icon' | 'text'> & Partial<LogEntry> & { workerId?: number };

const say = (item: StepActivityResponse, log: StepLog): Said => {
  const message = item.message ?? '';
  const at = ms(item.createdAt);
  const near = <T extends { createdAt?: string }>(list: T[]) =>
    list
      .filter((other) => Math.abs(ms(other.createdAt) - at) <= NEAR)
      .sort((a, b) => Math.abs(ms(a.createdAt) - at) - Math.abs(ms(b.createdAt) - at))[0] as T | undefined;

  switch (item.type) {
    case 'STATUS_CHANGED': {
      const change = /from (\w+) to (\w+)/.exec(message);
      const to = change?.[2] ?? (/started the step/.test(message) ? 'STARTED' : /ONGOING/.test(message) ? 'ONGOING' : /completed the step/.test(message) ? 'COMPLETED' : '');
      if (change?.[1] === 'SKIPPED') return { kind: 'progress', icon: 'change', text: 'brought this step back' };
      if (change?.[1] === 'COMPLETED' && to !== 'SKIPPED') return { kind: 'progress', icon: 'change', text: 'opened this step again' };
      const words = STATUS_WORDS[to];
      return words ? { kind: 'progress', icon: words[1], text: words[0] } : { kind: 'progress', icon: 'change', text: 'changed this step', detail: message };
    }
    case 'WORKER_ASSIGNED':
    case 'WORKER_REMOVED':
    case 'WORKER_UNASSIGNED': {
      const workerId = Number(/ID (\d+)/.exec(message)?.[1]) || undefined;
      return { kind: 'change', icon: 'change', text: item.type === 'WORKER_ASSIGNED' ? 'gave this step to' : 'took this step from', workerId };
    }
    case 'STEP_CREATED':
      return { kind: 'change', icon: 'change', text: 'added this step' };
    case 'STEP_REORDERED':
      return { kind: 'change', icon: 'change', text: 'changed the order of the steps' };
    case 'STEP_UPDATED':
    case 'STEP_DATA_UPDATED':
      return { kind: 'change', icon: 'change', text: UPDATE_WORDS[message] ?? 'changed this step', detail: UPDATE_WORDS[message] ? undefined : message };
    case 'COMMENT':
    case 'COMMENT_ADDED':
      if (message === 'Edited a comment') return { kind: 'message', icon: 'message', text: 'changed a message' };
      if (message === 'Deleted a comment') return { kind: 'message', icon: 'message', text: 'deleted a message' };
      return { kind: 'message', icon: 'message', text: 'wrote', quote: isFormatted(message) ? htmlToPlainText(message) : message.trim() };
    case 'ATTACHMENT_ADDED': {
      const name = message.replace(/^(Worker uploaded|Uploaded) /, '');
      const file = near(log.timeline.filter((other) => other.itemType === 'ATTACHMENT' && other.content === name));
      if (file?.description === BEFORE_PHOTO) return { kind: 'file', icon: 'photo', text: 'added a before photo', file };
      if (file?.description === AFTER_PHOTO) return { kind: 'file', icon: 'photo', text: 'added an after photo', file };
      return { kind: 'file', icon: 'file', text: file ? 'added a file' : `added ${name}`, file };
    }
    case 'ATTACHMENT_UPDATED':
      return { kind: 'file', icon: 'file', text: `changed ${message.replace(/^Updated attachment: /, '')}` };
    case 'ATTACHMENT_DELETED':
    case 'ATTACHMENT_REMOVED':
      return { kind: 'file', icon: 'file', text: `deleted ${message.replace(/^Deleted /, '')}` };
    case 'VISIT_LOGGED': {
      const visit = near(log.visits);
      return { kind: 'hours', icon: 'hours', text: visit?.workedMinutes ? `added ${formatWorked(visit.workedMinutes)}` : 'added hours', detail: visit?.description || undefined };
    }
    case 'VISIT_UPDATED':
      return { kind: 'hours', icon: 'hours', text: 'changed some hours' };
    case 'VISIT_DELETED':
      return { kind: 'hours', icon: 'hours', text: 'deleted some hours' };
    case 'SLA_BREACHED':
      return { kind: 'progress', icon: 'late', text: 'Deadline missed' };
    default:
      return { kind: 'change', icon: 'change', text: 'made a change', detail: message || undefined };
  }
};

/** The whole job's log, newest first, with things done in one go said once. */
export const buildLog = (logs: StepLog[], workerName: (id: number) => string | undefined): LogEntry[] => {
  const all = logs
    .flatMap((log) => log.activity.map((item) => ({ item, log })))
    .sort((a, b) => ms(a.item.createdAt) - ms(b.item.createdAt) || (a.item.id ?? 0) - (b.item.id ?? 0));

  const entries: LogEntry[] = [];
  // What was joined together: the people of a handover, or how many steps were added
  const names = new Map<LogEntry, string[]>();
  const counts = new Map<LogEntry, number>();

  for (const { item, log } of all) {
    const { workerId, ...said } = say(item, log);
    const same = [...entries].reverse().find((entry) => ms(item.createdAt) - ms(entry.time) <= TOGETHER && entry.actorId === item.actorId && entry.text === said.text);

    if (said.text === 'gave this step to' || said.text === 'took this step from') {
      const name = (workerId !== undefined && workerName(workerId)) || 'a former worker';
      const partner = [...entries].reverse().find((entry) => names.has(entry) && entry.text === said.text && entry.stepIds[0] === log.stepId && entry.actorId === item.actorId && ms(item.createdAt) - ms(entry.time) <= TOGETHER);
      if (partner) {
        names.get(partner)!.push(name);
        continue;
      }
      const entry: LogEntry = { ...said, key: String(item.id), time: item.createdAt ?? '', actorId: item.actorId, actorUsername: item.actorUsername, stepIds: [log.stepId] };
      names.set(entry, [name]);
      entries.push(entry);
      continue;
    }
    if (same && (item.type === 'STEP_CREATED' || item.type === 'STEP_REORDERED')) {
      counts.set(same, (counts.get(same) ?? 1) + 1);
      same.stepIds.push(log.stepId);
      continue;
    }
    entries.push({ ...said, key: String(item.id), time: item.createdAt ?? '', actorId: item.actorId, actorUsername: item.actorUsername, stepIds: [log.stepId] });
  }

  names.forEach((list, entry) => (entry.text = `${entry.text} ${joinNames([...new Set(list)])}`));
  // The same people given several steps in one go: said once
  const merged = entries.reduce<LogEntry[]>((list, entry) => {
    const same = names.has(entry) && list.find((other) => names.has(other) && other.text === entry.text && other.actorId === entry.actorId && ms(entry.time) - ms(other.time) <= TOGETHER);
    if (!same) return [...list, entry];
    counts.set(same, (counts.get(same) ?? 1) + 1);
    same.stepIds.push(...entry.stepIds);
    return list;
  }, []);
  counts.forEach((count, entry) => names.has(entry) && (entry.text = entry.text.replace('this step', `${count} steps`)));
  counts.forEach((count, entry) => entry.text === 'added this step' && (entry.text = `added ${count} steps`));
  return merged.reverse();
};

/** "YYYY-MM-DD" where the reader is */
export const localDay = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const byDay = (entries: LogEntry[]): { day: string; entries: LogEntry[] }[] => {
  const days = new Map<string, LogEntry[]>();
  entries.forEach((entry) => {
    const day = localDay(entry.time);
    days.set(day, [...(days.get(day) ?? []), entry]);
  });
  return [...days].map(([day, list]) => ({ day, entries: list }));
};
