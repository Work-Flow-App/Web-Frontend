import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import type { AssetAssignmentResponse, JobResponse } from '../../../../services/api';
import { currentJobOf, daysLate, dueText, freeName, ownNotes, pictureOf, placesOf, searchTools, storageKeyOf, worthAfter } from './holdings';
import { iconIn, shapeOf } from './toolShapes';

const now = dayjs('2026-12-24T12:00:00');
const out = (days: number, expected?: number, more: Partial<AssetAssignmentResponse> = {}): AssetAssignmentResponse => ({
  assignmentId: 1,
  assignedAt: now.subtract(days, 'day').toISOString(),
  expectedDurationDays: expected,
  ...more,
});
const workers = [
  { id: 1, name: 'Robert' },
  { id: 2, name: 'Andrew' },
];
const jobs = [
  { id: 90, jobRef: 36, status: 'IN_PROGRESS', assignedWorkerIds: [2], address: { street: '14 Mill Lane', city: 'Leeds' } },
  { id: 91, jobRef: 33, status: 'COMPLETED', assignedWorkerIds: [1] },
  { id: 92, jobRef: 40, status: 'NEW', assignedWorkerIds: [1, 2] },
] as JobResponse[];

describe('when tools are due back', () => {
  it('counts late days', () => {
    expect(daysLate(out(8, 3), now)).toBe(5);
    expect(daysLate(out(3, 3), now)).toBe(0);
    expect(daysLate(out(30), now)).toBe(0);
  });

  it('says it in words', () => {
    expect(dueText(out(8, 3), now)).toBe('5 days late');
    expect(dueText(out(4, 3), now)).toBe('1 day late');
    expect(dueText(out(3, 3), now)).toBe('Back today');
    expect(dueText(out(0, 1), now)).toBe('Back tomorrow');
    expect(dueText(out(0, 4), now)).toBe('Back Monday');
    expect(dueText(out(0, 9), now)).toBe('Back 2 January');
    expect(dueText(out(0), now)).toBe('No date set');
  });
});

describe('where tools are', () => {
  const tools = [
    { asset: { id: 1, name: 'Van' }, assignment: out(9, undefined, { assignmentId: 1, assignedWorkerId: 1 }) },
    { asset: { id: 2, name: 'Saw' }, assignment: out(8, 3, { assignmentId: 2, assignedWorkerId: 2, jobId: 90, jobRef: 36 }) },
    { asset: { id: 3, name: 'Steps' }, assignment: out(1, 3, { assignmentId: 3, assignedWorkerId: 1, jobId: 91, jobRef: 33 }) },
    { asset: { id: 4, name: 'Dryer' }, assignment: out(1, 9, { assignmentId: 4, assignedWorkerId: 1, jobId: 90, jobRef: 36 }) },
    { asset: { id: 5, name: 'Pump' }, assignment: out(1, 9, { assignmentId: 5, address: { street: 'Unit 4', city: 'York' } }) },
  ];

  it('puts finished jobs first, then late tools', () => {
    const places = placesOf(tools, jobs, workers, now);
    expect(places.map((place) => place.title)).toEqual(['Job 33', 'Job 36', 'Robert', 'Somewhere else']);
    expect(places[0].finished).toBe(true);
    expect(places[1].about).toBe('With Andrew and Robert, 14 Mill Lane, Leeds');
    expect(places[1].tools.map((tool) => tool.asset.name)).toEqual(['Saw', 'Dryer']);
    expect(places[3].about).toBe('Unit 4, York');
  });

  it('does not call a job finished when it was not loaded', () => expect(placesOf([tools[2]], [], workers, now)[0].finished).toBe(false));

  it('finds tools by person, job or name', () => {
    expect(searchTools(tools, 'andrew', workers).map((t) => t.asset.id)).toEqual([2]);
    expect(searchTools(tools, 'job 36', workers)).toHaveLength(2);
    expect(searchTools(tools, '  ', workers)).toHaveLength(5);
  });

  it('suggests the job someone is working on', () => {
    expect(currentJobOf(2, jobs)?.jobRef).toBe(36);
    expect(currentJobOf(1, jobs)?.jobRef).toBe(40);
    expect(currentJobOf(9, jobs)).toBeUndefined();
  });
});

describe('details of a tool', () => {
  it('works out what it is worth', () => {
    expect(worthAfter(240, 20, 0, 1)).toBeCloseTo(192);
    expect(worthAfter(240, 20, 150, 3)).toBe(150);
    expect(worthAfter(240, 0, 0, 5)).toBe(240);
  });

  it('finds a free name', () => {
    expect(freeName('Hammer drill', ['Saw'])).toBe('Hammer drill');
    expect(freeName('hammer drill', ['Hammer drill', 'Hammer drill 2'])).toBe('hammer drill 3');
    expect(freeName('Hammer drill 2', ['Hammer drill 2'])).toBe('Hammer drill 3');
  });

  it('picks the picture, not the receipt', () => {
    const file = (fileName: string, fileType = 'image/png') => ({ fileName, fileType });
    expect(pictureOf([file('receipt.png'), file('manual.pdf', 'application/pdf')])).toBeUndefined();
    expect(pictureOf([file('front.png'), file('tool-picture.png'), file('tool-picture.jpg')])?.fileName).toBe('tool-picture.jpg');
    expect(pictureOf([file('receipt.png'), file('front.png')])?.fileName).toBe('front.png');
  });

  it('reads the storage key from a link', () => {
    expect(storageKeyOf('https://bucket.s3.aws.com/companies/1/assets/2/a%20b.png?sig=1')).toBe('companies/1/assets/2/a b.png');
    expect(storageKeyOf('companies/1/a.png')).toBe('companies/1/a.png');
  });

  it('copes with what the API leaves empty, which it sends as null', () => {
    expect(ownNotes(null)).toBe('');
    expect(pictureOf(null)).toBeUndefined();
    expect(shapeOf(null)).toBe('toolbox');
  });

  it('reads a picked icon from its file name', () => {
    expect(iconIn('tool-picture-saw.png')).toBe('saw');
    expect([iconIn('tool-picture.png'), iconIn('tool-picture-cat.png'), iconIn(null)]).toEqual([undefined, undefined, undefined]);
  });

  it('hides the lines the system adds', () => expect(ownNotes('Key in the office\n[SYSTEM ALERT - 2026-12-20] SLA Breached!')).toBe('Key in the office'));

  it('draws the right tool', () => {
    expect(['Hammer drill', 'Step ladder', 'Long ladder', 'Dehumidifier', 'Van 2', 'Fancy thing', 'Caravan jack'].map(shapeOf)).toEqual(['drill', 'stepLadder', 'ladder', 'dehumidifier', 'van', 'toolbox', 'toolbox']);
  });
});
