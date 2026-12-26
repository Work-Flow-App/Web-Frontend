/**
 * How a job's messages are ordered, grouped and labelled. No React in here, so it can be tested
 * on its own.
 */
import type { JobWorkflowStepResponse, StepTimelineItemResponse } from '../../../../services/api';
import { isImageAttachment } from '../../../../utils/attachmentHelpers';
import { AFTER_PHOTO, BEFORE_PHOTO } from '../BeforeAfterPhotos/BeforeAfterPhotos.utils';

const MINUTE = 60_000;
/** Photos sent within this time of each other show side by side */
const SAME_SET = 30 * MINUTE;
/** Messages this close together don't repeat the person's name */
const SAME_BREATH = 5 * MINUTE;

export interface Message extends StepTimelineItemResponse {
  stepId: number;
}

export const isFile = (message: Message) => message.itemType === 'ATTACHMENT';
/** An attachment's content is its original name; the link ends in the stored file's id */
export const fileNameOf = (message: Message) => message.content || 'File';
export const isPhoto = (message: Message) =>
  isFile(message) && Boolean(message.fileUrl) && (isImageAttachment(undefined, fileNameOf(message)) || isImageAttachment(undefined, message.fileUrl?.split('?')[0]));

const timeOf = (message: Message) => (message.createdAt ? new Date(message.createdAt).getTime() : 0);

/** The type names people see. A plain message needs no name of its own. */
export const TYPE_NAMES: Record<string, string> = {
  GENERAL: 'Message',
  INTERNAL_NOTE: 'Internal note',
  ADDITIONAL: 'Extra information',
  COMPLAINT: 'Complaint',
  APPROVAL: 'Approval',
  REJECTION: 'Rejection',
};
/** The types the office can choose when writing */
export const WRITABLE_TYPES = ['GENERAL', 'INTERNAL_NOTE', 'ADDITIONAL', 'COMPLAINT'] as const;
export const typeOf = (message: Message): string => message.discussionType ?? 'GENERAL';

/** Every message on the job, oldest first. */
export const mergeMessages = (steps: JobWorkflowStepResponse[], perStep: (StepTimelineItemResponse[] | undefined)[]): Message[] =>
  steps
    .flatMap((step, i) => (perStep[i] ?? []).map((item) => ({ ...item, stepId: step.id! })))
    .sort((a, b) => timeOf(a) - timeOf(b));

export type Entry =
  | { kind: 'step'; key: string; stepId: number }
  | { kind: 'message'; key: string; message: Message; follows: boolean }
  | { kind: 'photos'; key: string; photos: Message[]; follows: boolean };

const keyOf = (message: Message) => `${message.itemType}-${message.id}`;

/** The conversation as it's drawn: a line where the step changes, and photos sent together side by side. */
export const buildEntries = (messages: Message[]): Entry[] => {
  const entries: Entry[] = [];
  let last: Message | undefined;
  for (const message of messages) {
    if (last?.stepId !== message.stepId) entries.push({ kind: 'step', key: `step-${keyOf(message)}`, stepId: message.stepId });
    const samePerson = last !== undefined && last.stepId === message.stepId && last.actorId === message.actorId;
    const gap = last ? timeOf(message) - timeOf(last) : Infinity;
    const previous = entries[entries.length - 1];
    if (isPhoto(message) && samePerson && gap <= SAME_SET && previous?.kind === 'photos') {
      previous.photos.push(message);
    } else {
      const follows = samePerson && gap <= SAME_BREATH;
      entries.push(
        isPhoto(message)
          ? { kind: 'photos', key: keyOf(message), photos: [message], follows }
          : { kind: 'message', key: keyOf(message), message, follows }
      );
    }
    last = message;
  }
  // "Before" goes on the left, whichever was sent first
  const place = (photo: Message) => (photo.description === BEFORE_PHOTO ? 0 : photo.description === AFTER_PHOTO ? 1 : 2);
  entries.forEach((entry) => entry.kind === 'photos' && entry.photos.sort((a, b) => place(a) - place(b)));
  return entries;
};

/** "Before", "After", or nothing */
export const photoTag = (message: Message) =>
  message.description === BEFORE_PHOTO ? 'Before' : message.description === AFTER_PHOTO ? 'After' : '';

/** "Today 08:02", "Yesterday 12:05", "Mon 09:10", "12 Dec 09:10" */
export const timeLabel = (iso: string | undefined, now: number): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const midnight = (value: number | Date) => new Date(value).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(now) - midnight(date)) / (24 * 60 * MINUTE));
  if (days === 0) return `Today ${time}`;
  if (days === 1) return `Yesterday ${time}`;
  if (days > 1 && days < 7) return `${date.toLocaleDateString('en-GB', { weekday: 'short' })} ${time}`;
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(!sameYear && { year: 'numeric' }) })} ${time}`;
};

/** Written in the text editor (bold, lists…) rather than typed as plain text */
export const isFormatted = (content = '') => /<\/?(p|br|strong|b|em|i|u|s|ul|ol|li|a|div|span|h[1-6])(\s[^>]*)?\/?>/i.test(content);
