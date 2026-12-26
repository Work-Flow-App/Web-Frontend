/**
 * The sums behind the hours calendar: which week, how long, and where each block goes. No React
 * in here, so it can be tested on its own. Days are "YYYY-MM-DD" and times are minutes after
 * midnight, both as the worker wrote them, so no time zone can shift them.
 */
import type { StepVisitLogResponse } from '../../../../services/api';

export interface Visit extends StepVisitLogResponse {
  stepId: number;
}

const pad = (n: number) => String(n).padStart(2, '0');
const toDate = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const addDays = (day: string, count: number) => {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
};

/** The Monday of that day's week */
export const weekOf = (day: string) => addDays(day, -((toDate(day).getDay() + 6) % 7));

/** "08:30:00" → 510. Null when there's no time. */
export const toMinutes = (time?: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time ?? '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

export const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** 210 → "3 h 30", 45 → "45 min" */
export const shortHours = (minutes: number): string => {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${pad(rest)}` : `${hours} h`;
};

export const dayLabel = (day: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  toDate(day).toLocaleDateString('en-GB', options).replace(',', '');

/** "21 to 27 Dec", "28 Dec to 3 Jan" */
export const weekLabel = (monday: string) => {
  const sunday = addDays(monday, 6);
  const sameMonth = monday.slice(0, 7) === sunday.slice(0, 7);
  return `${dayLabel(monday, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' })} to ${dayLabel(sunday, { day: 'numeric', month: 'short' })}`;
};

export const total = (visits: Visit[]) => visits.reduce((sum, visit) => sum + (visit.workedMinutes ?? 0), 0);

export const visitsInWeek = (visits: Visit[], monday: string) => {
  const nextMonday = addDays(monday, 7);
  return visits.filter((visit) => visit.visitDate && visit.visitDate >= monday && visit.visitDate < nextMonday);
};

/** Monday to Friday, with the weekend only when someone worked it */
export const daysShown = (monday: string, visits: Visit[]) => {
  const has = (offset: number) => visits.some((visit) => visit.visitDate === addDays(monday, offset));
  const count = has(6) ? 7 : has(5) ? 6 : 5;
  return Array.from({ length: count }, (_, i) => addDays(monday, i));
};

/** The nearest week with hours, for when the one on show is empty; the later one if two are as close */
export const nearestWeek = (visits: Visit[], monday: string): string | null => {
  const weeks = [...new Set(visits.flatMap((visit) => (visit.visitDate ? [weekOf(visit.visitDate)] : [])))].filter((week) => week !== monday);
  const away = (week: string) => Math.abs(toDate(week).getTime() - toDate(monday).getTime());
  return weeks.sort((a, b) => away(a) - away(b) || (a < b ? 1 : -1))[0] ?? null;
};

/** Has a start and a later finish, so it can be drawn on the calendar */
export const isTimed = (visit: Visit) => {
  const from = toMinutes(visit.timeIn);
  const to = toMinutes(visit.timeOut);
  return from !== null && to !== null && to > from;
};

/** "08:30 to 12:00", or what is known */
export const timeText = (visit: Visit) => {
  const from = toMinutes(visit.timeIn);
  const to = toMinutes(visit.timeOut);
  if (from !== null && to !== null) return `${clock(from)} to ${clock(to)}`;
  if (from !== null) return `Started ${clock(from)}, no finish time`;
  if (to !== null) return `Finished ${clock(to)}, no start time`;
  return 'No times given';
};

/** The hours the calendar covers: a normal day, stretched to fit early and late work */
export const hourRange = (visits: Visit[]): { from: number; to: number } => {
  const timed = visits.filter(isTimed);
  return {
    from: Math.min(8, ...timed.map((visit) => Math.floor(toMinutes(visit.timeIn)! / 60))),
    to: Math.max(16, ...timed.map((visit) => Math.ceil(toMinutes(visit.timeOut)! / 60))),
  };
};

export interface Block {
  visit: Visit;
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

/** Places a day's visits side by side where they overlap. Very short ones count as `minimum` long, as that's how tall they're drawn. */
export const layoutDay = (visits: Visit[], minimum = 30): Block[] => {
  const blocks = visits
    .filter(isTimed)
    .map((visit) => ({ visit, start: toMinutes(visit.timeIn)!, end: toMinutes(visit.timeOut)!, lane: 0, lanes: 1 }))
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const bottom = (block: Block) => Math.max(block.end, block.start + minimum);

  let group: Block[] = [];
  let groupEnd = -1;
  const close = () => {
    const lanes = Math.max(0, ...group.map((block) => block.lane)) + 1;
    group.forEach((block) => (block.lanes = lanes));
    group = [];
  };
  for (const block of blocks) {
    if (group.length && block.start >= groupEnd) close();
    if (!group.length) groupEnd = -1;
    const taken = new Set(group.filter((other) => bottom(other) > block.start).map((other) => other.lane));
    while (taken.has(block.lane)) block.lane += 1;
    group.push(block);
    groupEnd = Math.max(groupEnd, bottom(block));
  }
  close();
  return blocks;
};

export interface HoursForm {
  stepId: number;
  date: string;
  from: string;
  to: string;
  text: string;
}

/** What's wrong with the form, or nothing. `before` is the visit being changed. */
export const hoursProblem = ({ date, from, to }: HoursForm, before?: Visit): string => {
  if (!date) return 'Choose the day.';
  // The API can't clear a saved time, and older entries may never have had one
  if ((!from && (!before || before.timeIn)) || (!to && (!before || before.timeOut))) return 'Fill in the start and finish times.';
  if (from && to && to <= from) return 'The finish time must be after the start. If the work went past midnight, add each day separately.';
  return '';
};
