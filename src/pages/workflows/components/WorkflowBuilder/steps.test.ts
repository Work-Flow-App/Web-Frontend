import { describe, expect, it } from 'vitest';
import { newStep, nudge, pieceAtTop, piecesOf, startDays, stepTime, stepsFrom, timeText, toRequest, turnTo, wholeTime, withExpected, withLatest, withUnit, type Step } from './steps';

const DAY = 1440;
const step = (more: Partial<Step> = {}): Step => ({ ...newStep('Visit'), ...more });
const timed = (days: number, late?: number) => step({ unit: 'days', expected: days * DAY, latest: late && late * DAY });

describe('steps', () => {
  it('reads steps in order, with null for what is not set', () => {
    const nothing = null as unknown as undefined;
    const steps = stepsFrom([
      { id: 2, name: 'B', orderIndex: 2, description: nothing, expectedDurationMinutes: 240, maximumDurationMinutes: DAY },
      { id: 1, name: 'A', orderIndex: 1, optional: true, expectedDurationMinutes: nothing, maximumDurationMinutes: nothing },
    ]);
    expect(steps.map((s) => [s.name, s.unit, s.note, s.optional])).toEqual([['A', undefined, '', true], ['B', 'hours', '', false]]);
    expect(stepsFrom(null)).toEqual([]);
  });

  it('saves what was loaded unchanged, whatever the minutes are', () => {
    const [first] = toRequest(stepsFrom([{ id: 1, name: 'A', description: 'Note', orderIndex: 1, expectedDurationMinutes: 95, maximumDurationMinutes: 2000, optional: false }]))!;
    expect(first).toEqual({ id: 1, name: 'A', description: 'Note', orderIndex: 0, optional: false, expectedDurationMinutes: 95, maximumDurationMinutes: 2000 });
  });

  it('saves no times for a step that can take any time', () => {
    const [saved] = toRequest([withUnit(timed(2, 3), undefined)])!;
    expect([saved.expectedDurationMinutes, saved.maximumDurationMinutes]).toEqual([undefined, undefined]);
  });

  it('writes times in words', () => {
    expect([timeText(DAY, 'days'), timeText(90, 'hours'), timeText(10, 'hours')]).toEqual(['1 day', '1.5 hours', '10 minutes']);
    expect([stepTime(step()), stepTime(timed(2)), stepTime(step({ unit: 'days', latest: DAY }))]).toEqual(['Any time', '2 days', 'Late after 1 day']);
  });

  it('goes to the next whole hour or day and never below one', () => {
    expect([nudge(90, 'hours', 1), nudge(90, 'hours', -1), nudge(60, 'hours', -1)]).toEqual([120, 60, 60]);
  });

  it('keeps late after the time it should take', () => {
    expect(withExpected(timed(2, 3), 3 * DAY).latest).toBe(4 * DAY);
    expect(withExpected(timed(2), 5 * DAY).latest).toBeUndefined();
    expect(withLatest(timed(2, 3), DAY).latest).toBe(3 * DAY);
  });

  it('keeps the number when the unit changes', () => {
    const hours = withUnit(timed(2, 3), 'hours');
    expect([hours.expected, hours.latest]).toEqual([120, 180]);
    expect(withUnit(step(), 'days')).toMatchObject({ expected: DAY, latest: undefined });
  });

  it('adds up the job and finds the day each step starts', () => {
    const steps = [step({ unit: 'hours', expected: 240 }), timed(2), step(), timed(1)];
    expect(wholeTime(steps)).toBe('4 days');
    expect(startDays(steps)).toEqual([1, 1, 3, 3]);
    expect([wholeTime([step()]), wholeTime([steps[0]])]).toEqual([undefined, '4 hours']);
  });

  it('turns the wheel the short way and finds the piece at the top', () => {
    const pieces = piecesOf([timed(1), timed(1), timed(1), timed(1)]);
    expect(pieces.map((piece) => piece.size)).toEqual([25, 25, 25, 25]);
    expect(turnTo(pieces[3], -45)).toBe(45);
    pieces.forEach((piece, index) => expect(pieceAtTop(pieces, turnTo(piece, 725))).toBe(index));
  });
});
