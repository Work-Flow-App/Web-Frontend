import { describe, expect, it } from 'vitest';
import { addDays, daysShown, hourRange, hoursProblem, layoutDay, nearestWeek, shortHours, timeText, visitsInWeek, weekLabel, weekOf, type Visit } from './hours';

const visit = (visitDate: string, timeIn?: string, timeOut?: string, id = 1): Visit => ({ id, stepId: 1, visitDate, timeIn, timeOut });

describe('weeks', () => {
  it('start on Monday, Sunday included in the week before', () => {
    expect(weekOf('2026-12-21')).toBe('2026-12-21');
    expect(weekOf('2026-12-27')).toBe('2026-12-21');
    expect(weekOf('2027-01-01')).toBe('2026-12-28');
  });
  it('cross clock changes and years without losing a day', () => {
    expect(addDays('2026-03-23', 7)).toBe('2026-03-30');
    expect(addDays('2026-10-19', 7)).toBe('2026-10-26');
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  });
  it('are named by their first and last day', () => {
    expect(weekLabel('2026-12-21')).toBe('21 to 27 Dec');
    expect(weekLabel('2026-12-28')).toBe('28 Dec to 3 Jan');
  });
  it('hold only their own visits', () => {
    const all = [visit('2026-12-20'), visit('2026-12-21'), visit('2026-12-27'), visit('2026-12-28')];
    expect(visitsInWeek(all, '2026-12-21').map((v) => v.visitDate)).toEqual(['2026-12-21', '2026-12-27']);
  });
  it('show the weekend only when someone worked it', () => {
    expect(daysShown('2026-12-21', [visit('2026-12-22')])).toHaveLength(5);
    expect(daysShown('2026-12-21', [visit('2026-12-26')])).toHaveLength(6);
    expect(daysShown('2026-12-21', [visit('2026-12-27')])).toHaveLength(7);
  });
  it('point to the closest one with hours', () => {
    const all = [visit('2026-11-03'), visit('2026-12-08')];
    expect(nearestWeek(all, '2026-12-21')).toBe('2026-12-07');
    expect(nearestWeek([], '2026-12-21')).toBeNull();
  });
});

describe('times', () => {
  it('read simply', () => {
    expect(shortHours(210)).toBe('3 h 30');
    expect(shortHours(65)).toBe('1 h 05');
    expect(shortHours(120)).toBe('2 h');
    expect(shortHours(45)).toBe('45 min');
  });
  it('say what is missing', () => {
    expect(timeText(visit('2026-12-21', '08:30:00', '12:00:00'))).toBe('08:30 to 12:00');
    expect(timeText(visit('2026-12-21', '08:30:00'))).toBe('Started 08:30, no finish time');
    expect(timeText(visit('2026-12-21'))).toBe('No times given');
  });
  it('stretch the calendar for early and late work', () => {
    expect(hourRange([visit('2026-12-21', '09:00', '10:00')])).toEqual({ from: 8, to: 16 });
    expect(hourRange([visit('2026-12-21', '05:30', '10:00'), visit('2026-12-21', '18:00', '19:15')])).toEqual({ from: 5, to: 20 });
  });
});

describe('layoutDay', () => {
  it('puts overlapping visits side by side and gives others the full width', () => {
    const blocks = layoutDay([visit('d', '08:00', '12:30', 1), visit('d', '09:00', '11:15', 2), visit('d', '13:00', '15:00', 3)]);
    expect(blocks.map((b) => [b.visit.id, b.lane, b.lanes])).toEqual([[1, 0, 2], [2, 1, 2], [3, 0, 1]]);
  });
  it('uses a lane again once it is free', () => {
    const blocks = layoutDay([visit('d', '08:00', '12:00', 1), visit('d', '08:00', '09:00', 2), visit('d', '09:00', '10:00', 3)]);
    expect(blocks.map((b) => [b.visit.id, b.lane, b.lanes])).toEqual([[1, 0, 2], [2, 1, 2], [3, 1, 2]]);
  });
  it('keeps very short visits from being drawn over', () => {
    expect(layoutDay([visit('d', '08:00', '08:05', 1), visit('d', '08:10', '09:00', 2)]).map((b) => b.lane)).toEqual([0, 1]);
  });
  it('leaves out visits without both times', () => {
    expect(layoutDay([visit('d', '08:00'), visit('d', '08:00', '08:00')])).toEqual([]);
  });
});

describe('hoursProblem', () => {
  const form = { stepId: 1, date: '2026-12-21', from: '08:00', to: '10:00', text: '' };
  it('accepts a good entry', () => expect(hoursProblem(form)).toBe(''));
  it('asks for times', () => expect(hoursProblem({ ...form, to: '' })).toContain('start and finish'));
  it('refuses a finish before the start', () => expect(hoursProblem({ ...form, to: '07:00' })).toContain('after the start'));
  it("lets an old entry without times change its note", () => expect(hoursProblem({ ...form, from: '', to: '' }, visit('2026-12-21'))).toBe(''));
  it("won't clear a time that was saved", () => expect(hoursProblem({ ...form, to: '' }, visit('2026-12-21', '08:00', '10:00'))).not.toBe(''));
});
