import type { WorkflowBulkUpdateRequest, WorkflowStepResponse } from '../../../../services/api';

/** What a step's times are counted in. Nothing: it can take any time. */
export type Unit = 'hours' | 'days';

export interface Step {
  /** Stays the same while the page is open, also for steps that have no id yet */
  key: string;
  id?: number;
  name: string;
  note: string;
  optional: boolean;
  unit?: Unit;
  /** Minutes it should take */
  expected?: number;
  /** Minutes after which it is late. Nothing: never late. */
  latest?: number;
}

const DAY = 24 * 60;
const SIZE: Record<Unit, number> = { hours: 60, days: DAY };

let lastKey = 0;
export const newStep = (name: string): Step => ({ key: `new-${++lastKey}`, name, note: '', optional: false });

/** The steps in order. The API sends null, not nothing, for what isn't set. */
export const stepsFrom = (steps?: WorkflowStepResponse[] | null): Step[] =>
  [...(steps ?? [])]
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    .map((step) => {
      const times = [step.expectedDurationMinutes, step.maximumDurationMinutes].filter((minutes): minutes is number => Boolean(minutes));
      return {
        key: `step-${step.id}`,
        id: step.id,
        name: step.name ?? '',
        note: step.description ?? '',
        optional: Boolean(step.optional),
        unit: times.length === 0 ? undefined : times.every((minutes) => minutes % DAY === 0) ? 'days' : 'hours',
        expected: step.expectedDurationMinutes || undefined,
        latest: step.maximumDurationMinutes || undefined,
      };
    });

export const toRequest = (steps: Step[]): WorkflowBulkUpdateRequest['steps'] =>
  steps.map((step, index) => ({
    id: step.id,
    name: step.name.trim(),
    description: step.note.trim() || undefined,
    orderIndex: index,
    optional: step.optional,
    expectedDurationMinutes: step.unit && step.expected,
    maximumDurationMinutes: step.unit && step.latest,
  }));

// ── Times ────────────────────────────────────────────────────────────────────

/** How many hours or days, for the number box */
export const amountOf = (minutes: number, unit: Unit) => Math.round((minutes / SIZE[unit]) * 100) / 100;
export const minutesOf = (amount: number, unit: Unit) => Math.round(amount * SIZE[unit]);

export const timeText = (minutes: number, unit: Unit) => {
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  const amount = amountOf(minutes, unit);
  return `${amount} ${amount === 1 ? unit.slice(0, -1) : unit}`;
};

/** The time on a step's button in the list */
export const stepTime = ({ unit, expected, latest }: Step) => {
  if (unit && expected) return timeText(expected, unit);
  if (unit && latest) return `Late after ${timeText(latest, unit)}`;
  return 'Any time';
};

/** The next whole hour or day, up or down */
export const nudge = (minutes: number, unit: Unit, by: 1 | -1) => {
  const amount = minutes / SIZE[unit];
  return SIZE[unit] * Math.max(1, by > 0 ? Math.floor(amount) + 1 : Math.ceil(amount) - 1);
};

/** Being late always comes after the time it should take. */
export const withExpected = (step: Step, expected: number): Step => {
  const size = SIZE[step.unit ?? 'days'];
  return { ...step, expected, latest: step.latest && step.latest <= expected ? expected + size : step.latest };
};
export const withLatest = (step: Step, latest?: number): Step => {
  if (!latest) return { ...step, latest: undefined };
  const least = step.expected ? step.expected + 1 : 1;
  return { ...step, latest: latest >= least ? latest : step.expected! + SIZE[step.unit ?? 'days'] };
};

/** Another unit keeps the number: 2 days becomes 2 hours. */
export const withUnit = (step: Step, unit?: Unit): Step => {
  if (!unit || unit === step.unit) return { ...step, unit };
  const from = step.unit;
  if (!from) return { ...step, unit, expected: SIZE[unit], latest: undefined };
  const change = (minutes?: number) => minutes && SIZE[unit] * Math.max(1, Math.round(minutes / SIZE[from]));
  const expected = change(step.expected);
  return withLatest({ ...step, unit, expected }, change(step.latest));
};

const minutesFor = (step: Step) => (step.unit && step.expected) || 0;

/** "12 days", or nothing when no step has a time */
export const wholeTime = (steps: Step[]) => {
  const minutes = steps.reduce((sum, step) => sum + minutesFor(step), 0);
  if (minutes === 0) return undefined;
  return minutes < DAY ? timeText(Math.ceil(minutes / 60) * 60, 'hours') : timeText(Math.ceil(minutes / DAY) * DAY, 'days');
};

/** The day of the job each step starts on */
export const startDays = (steps: Step[]) => {
  let minutes = 0;
  return steps.map((step) => {
    const day = Math.floor(minutes / DAY) + 1;
    minutes += minutesFor(step);
    return day;
  });
};

// ── The wheel ────────────────────────────────────────────────────────────────

/** A step's piece of the wheel, in percent of the way round */
export interface Piece {
  start: number;
  size: number;
}

/** Longer steps get bigger pieces, but a very long one never leaves the others too small to tap. */
export const piecesOf = (steps: Step[]): Piece[] => {
  const weights = steps.map((step) => Math.max(1.1, Math.sqrt(minutesFor(step) / DAY) * 1.5));
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  let start = 0;
  return weights.map((weight) => {
    const piece = { start, size: (weight / all) * 100 };
    start += piece.size;
    return piece;
  });
};

/** How far to turn the wheel so a piece is at the top, going the short way round from where it is. */
export const turnTo = (piece: Piece, from: number) => {
  const turn = -(piece.start + piece.size / 2) * 3.6;
  return turn + Math.round((from - turn) / 360) * 360;
};

/** The piece at the top of a wheel that is turned this far */
export const pieceAtTop = (pieces: Piece[], degrees: number) => {
  const at = (((-degrees / 3.6) % 100) + 100) % 100;
  const found = pieces.findIndex((piece) => at < piece.start + piece.size);
  return found < 0 ? pieces.length - 1 : found;
};

export const READY_MADE = [
  { name: 'Simple visit', steps: ['Go to the job', 'Do the work', 'Take photos', 'Customer signs'] },
  { name: 'Quote first', steps: ['Visit and measure', 'Send the estimate', 'Customer says yes', 'Do the work', 'Customer signs'] },
  { name: 'Emergency call', steps: ['Call the customer', 'Make it safe', 'Fix the problem', 'Take photos'] },
];
