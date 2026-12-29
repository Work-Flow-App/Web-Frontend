import { describe, expect, it } from 'vitest';
import type { JobResponse, JobWorkflowResponse } from '../../../../services/api';
import { boxesFrom } from '../../../templates/components/JobForm/boxes';
import { factsOf, inTab, isChosen, namesIn, jobsOfWorker, nextSort, paramsFrom, rowOf, searchJobs, sortRows, viewFrom, worthOf, NEWEST_FIRST, readTogether } from './jobRows';

const NOW = new Date('2026-12-24T12:00:00').getTime();
const job = (more: object = {}) =>
  ({ id: 9, jobRef: 36, status: 'IN_PROGRESS', createdAt: '2026-12-22T09:00:00', customerName: 'Priya Shah', clientName: null, templateName: 'Drainage', workflowName: 'Drain call', estimateTotalNet: 1250, assignedWorkerIds: [1], address: { street: '14 Mill Road', city: 'Southport', postalCode: 'PR8 1AA' }, ...more }) as unknown as JobResponse;
const flow = (...steps: object[]) => ({ steps: steps.map((step, i) => ({ id: i, name: `Step ${i + 1}`, orderIndex: i + 1, status: 'NOT_STARTED', assignedWorkerIds: [1], ...step })) }) as unknown as JobWorkflowResponse;
const DONE = { status: 'COMPLETED' };
const LATE = { status: 'STARTED', startedAt: '2026-12-20T12:00:00', maximumDurationMinutes: 2880 };

describe('a row', () => {
  it('puts the postcode first, then the town and the street', () => expect(rowOf(job(), 'loading', NOW)).toMatchObject({ no: '36', created: '22 Dec', place: 'PR8 1AA', town: 'Southport', street: '14 Mill Road', status: 'In progress' }));
  it('puts the street first when there is no postcode', () => expect(rowOf(job({ address: { street: '14 Mill Road', city: 'Southport', postalCode: null } }), 'none', NOW)).toMatchObject({ place: '14 Mill Road', town: 'Southport', street: '' }));
  it('copes with nothing', () => expect(rowOf({ id: 1, address: null, customerName: null } as never, 'none', NOW)).toMatchObject({ place: '', customer: '', created: '', value: undefined }));
  it('says how late it is', () => expect(rowOf(job(), flow(DONE, LATE), NOW)).toMatchObject({ step: { total: 2, done: 1, name: 'Step 2', says: '2 days late', tone: 'late' }, needs: ['late'] }));
  it('says when nobody is going, and late wins', () => {
    const empty = job({ assignedWorkerIds: [] });
    expect(rowOf(empty, flow({ assignedWorkerIds: [] }), NOW)).toMatchObject({ step: { says: 'Nobody going' }, needs: ['nobody'], workerIds: [] });
    expect(rowOf(empty, flow({ ...LATE, assignedWorkerIds: null }), NOW)).toMatchObject({ step: { says: '2 days late' }, needs: ['late', 'nobody'] });
  });
  it('knows nobody is going before the steps are here', () => {
    expect(rowOf(job({ assignedWorkerIds: [] }), 'loading', NOW).needs).toEqual(['nobody']);
    expect(rowOf(job({ assignedWorkerIds: [], status: 'COMPLETED' }), 'loading', NOW).needs).toEqual([]);
  });
  it('counts a job with someone on a later step as staffed, but says this step has nobody', () => {
    expect(rowOf(job(), flow({ assignedWorkerIds: [] }, {}), NOW)).toMatchObject({ step: { says: 'Nobody on this step', tone: 'late' }, needs: [] });
  });
  it('is ready to finish when every step is done', () => expect(rowOf(job(), flow(DONE, { status: 'SKIPPED' }), NOW)).toMatchObject({ step: { done: 2, says: 'Ready to finish' }, needs: ['done'] }));
  it('needs nothing once the job is closed', () => {
    expect(rowOf(job({ status: 'CANCELLED' }), flow(DONE, LATE), NOW)).toMatchObject({ needs: [], step: { says: '1 of 2 done', tone: 'plain' } });
    expect(rowOf(job({ status: 'COMPLETED' }), flow(DONE), NOW).needs).toEqual([]);
    expect(rowOf(job({ archived: true }), flow(LATE), NOW).needs).toEqual([]);
  });
  it('waits to start after a finished step', () => expect(rowOf(job(), flow(DONE, {}), NOW).step.says).toBe('Waiting to start'));
});

describe('the list', () => {
  const rows = [
    rowOf(job({ id: 1, createdAt: '2026-12-01', estimateTotalNet: 5, address: { postalCode: 'PR10 1AA' } }), flow({}), NOW),
    rowOf(job({ id: 2, createdAt: '2026-12-02', estimateTotalNet: null, address: null }), flow(LATE), NOW),
    rowOf(job({ id: 3, createdAt: '2026-12-03', estimateTotalNet: 9, address: { postalCode: 'PR9 0DW' } }), flow({ assignedWorkerIds: [] }), NOW),
  ];
  const ids = (by: never, up: boolean) => sortRows(rows, { by, up }).map((row) => row.id);
  it('sorts, with empty ones last both ways', () => {
    expect(sortRows(rows, NEWEST_FIRST).map((row) => row.id)).toEqual([3, 2, 1]);
    expect(ids('place' as never, true)).toEqual([3, 1, 2]);
    expect(ids('place' as never, false)).toEqual([1, 3, 2]);
    expect(ids('value' as never, false)).toEqual([3, 1, 2]);
    expect(ids('step' as never, true)).toEqual([2, 3, 1]);
  });
  it('turns round on the second tap', () => expect([nextSort(NEWEST_FIRST, 'value'), nextSort({ by: 'value', up: false }, 'value')]).toEqual([{ by: 'value', up: false }, { by: 'value', up: true }]));
  it('adds up what they are worth', () => expect(worthOf(rows)).toBe(14));
  it('knows the tabs', () => expect([inTab(job(), 'active'), inTab(job({ status: 'COMPLETED' }), 'active'), inTab(job({ status: 'COMPLETED' }), 'completed')]).toEqual([true, false, true]));
  it('finds jobs by worker, and archived ones by postcode', () => {
    expect(jobsOfWorker([job(), job({ assignedWorkerIds: null })], [{ id: 1, name: 'Robert Hill' }], 'rob')).toHaveLength(1);
    expect(searchJobs([job(), job({ address: null })], 'pr8')).toHaveLength(1);
  });
  it('names the answers of the template', () => {
    const boxes = boxesFrom([{ id: 1, label: 'Kind of job', jobFieldType: 'DROPDOWN', options: 'Leak' }, { id: 2, label: 'Keys', jobFieldType: 'BOOLEAN' }, { id: 3, label: 'Rooms', jobFieldType: 'NUMBER' }]);
    expect(factsOf(boxes, job({ fieldValues: { 1: { value: 'Leak' }, 2: { value: false }, 3: null } }))).toEqual([{ id: 1, label: 'Kind of job', text: 'Leak' }, { id: 2, label: 'Keys', text: 'No' }]);
  });
  it('keeps the view in the address bar', () => {
    const view = { tab: 'completed' as const, search: 'pr9', today: true, added: { from: '2026-10-01' }, worth: { min: 250.01, max: 500 }, filters: { templateName: 'Drainage' } };
    expect(viewFrom(paramsFrom(view))).toEqual(view);
    expect(viewFrom(new URLSearchParams('status=NEW'))).toMatchObject({ tab: 'active', filters: { status: 'NEW' } });
    expect(viewFrom(new URLSearchParams('tab=archived&status=NEW&template=X')).filters).toEqual({ templateName: 'X' });
    expect(viewFrom(new URLSearchParams('tab=nonsense')).tab).toBe('active');
  });
});

describe('the filter', () => {
  const jobs = [job(), job({ customerName: ' Priya Shah ', estimateTotalNet: 90 }), job({ customerName: null, status: 'NEW' }), job({ customerName: 'Ben', createdAt: '2026-10-02T09:00:00' })];
  it('keeps the jobs that fit everything', () => {
    expect(jobs.map((one) => isChosen(one, { filters: { customerName: 'Priya Shah' } }))).toEqual([true, true, false, false]);
    expect(jobs.map((one) => isChosen(one, { filters: { customerName: 'Priya Shah' }, worth: { min: 1000 } }))).toEqual([true, false, false, false]);
    expect(jobs.map((one) => isChosen(one, { filters: { status: 'NEW' }, added: { from: '2026-12-01' } }))).toEqual([false, false, true, false]);
  });
  it('can leave one out, to count its other choices', () => expect(jobs.filter((one) => isChosen(one, { filters: { customerName: 'Ben' }, added: { from: '2026-12-01' } }, 'customerName'))).toHaveLength(3));
  it('lists each name once with its jobs', () => expect(namesIn(jobs, 'customerName')).toEqual([{ name: 'Ben', count: 1 }, { name: 'Priya Shah', count: 2 }]));
});

describe('readTogether', () => {
  it('reads a short list job by job', () => expect(readTogether(20, 1000)).toBe(false));
  it('reads a long list in one request', () => expect(readTogether(300, 1000)).toBe(true));
  it('does not download years of finished jobs for a few open ones', () => expect(readTogether(30, 9000)).toBe(false));
});
