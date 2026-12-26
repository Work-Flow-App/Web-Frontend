import dayjs from 'dayjs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../../services/api/axiosConfig', () => ({ axiosInstance: {} }));
vi.mock('../../../../config/env', () => ({ env: { apiBaseUrl: 'https://api.test' } }));

import { CertificateType } from '../../../../services/api/certificate';
import { NO_ANSWERS, answersOf, fileProblem, nextNeed, peopleOf, withEnd, withStart, withYears } from './certificateRules';

const today = dayjs('2026-12-26');
const full = { ...NO_ANSWERS, name: 'Gas Safe' };
const need = (answers = full, more = {}) => nextNeed({ answers, hasWorker: true, hasFile: true, ...more })?.text;

describe('how long it lasts', () => {
  it('counts from today, or from the start date when there is one', () => {
    expect(withYears(full, 2, today).end).toBe('2028-12-26');
    expect(withYears({ ...full, start: '2026-06-01' }, 2, today).end).toBe('2028-06-01');
  });
  it('moves the end along when the start changes, until someone picks a date', () => {
    const two = withYears(full, 2, today);
    expect(withStart(two, '2026-01-10', today).end).toBe('2028-01-10');
    expect(withStart(withEnd(two, '2027-05-05'), '2026-01-10', today).end).toBe('2027-05-05');
  });
  it('takes the end away for one that never ends', () => {
    expect(withYears(withEnd(full, '2027-05-05'), 0, today)).toMatchObject({ end: '', years: 0 });
    expect(withStart(withYears(full, 0, today), '2026-01-10', today).end).toBe('');
  });
  it('waits for the whole year to be typed', () => {
    expect(withStart(withYears(full, 1, today), '0020-01-10', today).end).toBe('2027-12-26');
  });
});

describe('nextNeed', () => {
  it('asks for one thing at a time, in order', () => {
    expect(need(NO_ANSWERS, { hasWorker: false, hasFile: false })).toBe('Choose a worker');
    expect(need(NO_ANSWERS, { hasFile: false })).toBe('Add the file');
    expect(need(NO_ANSWERS)).toBe('Give it a name');
    expect(need()).toBeUndefined();
  });
  it('asks what kind it is only for Other', () => {
    expect(need({ ...full, type: CertificateType.Other })).toBe('Say what kind it is');
    expect(need({ ...full, type: CertificateType.Other, kind: 'Confined space' })).toBeUndefined();
  });
  it('stops dates that cannot be right', () => {
    expect(need({ ...full, start: '2026-05-02', end: '2026-05-01' })).toBe('It ends before it starts');
    expect(need({ ...full, start: '2026-05-02', end: '2026-05-02' })).toBeUndefined();
    expect(need({ ...full, end: '0202-05-02' })).toBe('Check the year');
  });
  it('does not promise to take a saved date away, because the server keeps it', () => {
    const before = { id: 1, workerId: 2, type: CertificateType.License, name: 'Gas Safe', expiryDate: '2027-01-01' };
    expect(need(withEnd(answersOf(before), ''), { before })).toBe('Fill in the date');
    expect(need(withEnd(answersOf(before), '2028-01-01'), { before })).toBeUndefined();
  });
});

it('refuses an empty file and one over 15 MB', () => {
  const file = (size: number) => ({ size }) as File;
  expect(fileProblem(file(0))).toMatch(/empty/);
  expect(fileProblem(file(15 * 1024 * 1024 + 1))).toMatch(/15 MB/);
  expect(fileProblem(file(1000))).toBe('');
});

describe('peopleOf', () => {
  it('sorts by name, without those who left', () => {
    expect(peopleOf([{ id: 2, name: 'Sam' }, { id: 1, name: 'Aisha' }, { id: 3, name: 'Old', archived: true }, { name: 'Nobody' }]).map((one) => one.name)).toEqual(['Aisha', 'Sam']);
  });
  it('tells two workers with the same name apart', () => {
    expect(peopleOf([{ id: 1, name: 'Mo Ali', email: 'mo@a.example' }, { id: 2, name: 'Mo Ali' }]).map((one) => one.about)).toEqual(['mo@a.example', 'Number 2']);
  });
});
