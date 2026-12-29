import { describe, expect, it } from 'vitest';
import type { JobResponse, WorkflowEventsResponse } from '../../../../services/api';
import { addedByDay, areaOf, averageByMonth, bestAreas, bestCustomers, busiestDay, howLong, invoicedByMonth, invoicedThisMonth, missingDetails, nameOfJob, nextDays, runningTotal, stagesOf, teamToday, thingsToDo } from './homeRules';

const NOW = new Date(2026, 11, 25, 9, 24); // a Friday
const job = (id: number, over: Partial<JobResponse> = {}): JobResponse => ({
  id, jobRef: id, status: 'NEW', customerName: `Customer ${id}`, address: { street: '1 Mill Road', postalCode: 'PR8 1AB' }, assignedWorkerIds: [1], estimateTotalNet: 100, createdAt: '2026-12-22T10:00:00', ...over,
});

describe('nameOfJob', () => {
  it('uses the customer, then the client, then the number', () => {
    expect(nameOfJob({ customerName: 'Priya', clientName: 'Agency' })).toBe('Priya');
    expect(nameOfJob({ clientName: 'Agency' })).toBe('Agency');
    expect(nameOfJob({ jobRef: 7 })).toBe('Job 7');
  });
});

describe('missingDetails', () => {
  it('says one thing about each open job and nothing about finished ones', () => {
    const list = missingDetails([
      job(1), job(2, { customerName: undefined }), job(3, { address: undefined }), job(4, { assignedWorkerIds: [] }),
      job(5, { estimateTotalNet: 0 }), job(6, { assignedWorkerIds: [], status: 'COMPLETED' }), job(7, { assignedWorkerIds: [], archived: true }),
    ]);
    expect(list.map((one) => [one.job.id, one.what])).toEqual([[2, 'No customer'], [3, 'No address'], [4, 'Nobody is going'], [5, 'No price yet']]);
  });
});

const events: WorkflowEventsResponse = {
  groups: [
    { stepName: 'Fitting', orderIndex: 1, jobCount: 1, jobs: [{ jobId: 1, customerName: 'Priya', currentStepName: 'Fitting', currentStepStatus: 'STARTED', currentStepStartedAt: '2026-12-25T08:00:00', currentStepSlaBreached: true, assignedWorkerNames: ['Robert'] }] },
    { stepName: 'Booked in', orderIndex: 0, jobs: [] },
  ],
};

describe('stagesOf', () => {
  it('keeps every stage, in order, with its late jobs counted', () => {
    expect(stagesOf(events).map(({ name, count, late }) => [name, count, late])).toEqual([['Booked in', 0, 0], ['Fitting', 1, 1]]);
    expect(stagesOf(undefined)).toEqual([]);
  });
});

describe('teamToday', () => {
  const workers = [{ id: 3, name: 'Mia' }, { id: 2, name: 'Andrew' }, { id: 1, name: 'Robert' }, { id: 9, name: 'Gone', archived: true }];
  const rows = teamToday(workers, [job(1), job(2, { assignedWorkerIds: [2] })], stagesOf(events), [
    { jobId: 2, customerName: 'City Office', workerNames: ['Andrew'], scheduledTime: '2026-12-25T13:00:00', status: 'NEW' },
    { jobId: 5, customerName: 'Another day', workerNames: ['Mia'], scheduledTime: '2026-12-26T13:00:00', status: 'NEW' },
  ], NOW);

  it('puts late people first and free people last', () => {
    expect(rows.map((row) => row.worker.name)).toEqual(['Robert', 'Andrew', 'Mia']);
    expect(rows.map((row) => [row.late, row.free])).toEqual([[true, false], [false, false], [false, true]]);
  });
  it('says what each one is doing', () => {
    expect(rows.map((row) => row.says)).toEqual(['Priya, Fitting', 'Next, City Office at 13:00', 'Nothing booked today']);
  });
  it('draws work from when it started and a booking at its time', () => {
    expect(rows[0].bars[0]).toMatchObject({ kind: 'late', from: 8, to: 9.4 });
    expect(rows[1].bars[0]).toMatchObject({ kind: 'booked', from: 13, to: 14 });
  });
  it('keeps every bar inside the day, also at night', () => {
    for (const hour of [1.5, 6.9, 7.1, 12, 17.9, 23]) {
      const [row] = teamToday([{ id: 1, name: 'Robert' }], [job(1)], stagesOf(events), [], new Date(2026, 11, 25, Math.floor(hour), (hour % 1) * 60));
      expect(row.bars[0].from).toBeGreaterThanOrEqual(7);
      expect(row.bars[0].to).toBeLessThanOrEqual(18);
      expect(row.bars[0].to - row.bars[0].from).toBeGreaterThan(0.39);
    }
  });
  it('does not mix up two people with one name', () => {
    const [first, second] = teamToday([{ id: 1, name: 'Robert' }, { id: 8, name: 'Robert' }], [job(1)], stagesOf(events), [], NOW);
    expect([first.worker.id, first.free, second.worker.id, second.free]).toEqual([1, false, 8, true]);
  });
  it('shows a booking without a time as today, with no bar', () => {
    const [row] = teamToday([{ id: 1, name: 'Robert' }], [job(4)], [], [{ jobId: 4, customerName: 'Park', workerNames: ['Robert'], scheduledTime: '2026-12-25T00:00:00' }], NOW);
    expect([row.says, row.bars.length, row.free]).toEqual(['Next, Park today', 0, false]);
  });
});

describe('thingsToDo', () => {
  it('is empty when all is well', () => expect(thingsToDo([], [job(1)], [], [])).toEqual([]));
  it('lists late jobs, jobs with nobody, time off and certificates', () => {
    const list = thingsToDo(stagesOf(events), [job(2, { assignedWorkerIds: [] }), job(3, { assignedWorkerIds: [] })],
      [{ id: 1, workerId: 1, workerName: 'Andrew', leaveType: 'ANNUAL', startDate: '2027-01-12', endDate: '2027-01-16', status: 'PENDING' }],
      [{ certificateId: 1, workerId: 1, workerName: 'Robert', type: 'OTHER' as never, name: 'Gas Safe', expiryDate: '2027-01-03', daysUntilExpiry: 9 }]);
    expect(list.map((one) => [one.title, one.detail])).toEqual([
      ['Priya', 'Late on Fitting'], ['2 jobs have nobody', 'Customer 2 and 1 more'], ['Andrew', 'Asking for time off'], ['Robert', 'Gas Safe ends in 9 days'],
    ]);
  });
});

describe('customers and work', () => {
  it('adds up each customer and leaves cancelled jobs out', () => {
    const jobs = [job(1, { customerName: 'Park' }), job(2, { customerName: 'Park' }), job(3, { customerName: 'Bay', estimateTotalNet: 150 }), job(4, { customerName: 'Bay', status: 'CANCELLED', estimateTotalNet: 900 })];
    expect(bestCustomers(jobs)).toEqual([{ name: 'Park', value: 200, jobs: 2 }, { name: 'Bay', value: 150, jobs: 1 }]);
  });
  it('groups by the first half of a UK postcode, and keeps others whole', () => {
    expect(areaOf(job(1, { address: { postalCode: 'sw1a 1aa' } }))).toBe('SW1A');
    expect(areaOf(job(1, { address: { postalCode: '90210' } }))).toBe('90210');
    expect(areaOf(job(1, { address: { city: 'Dhaka' } }))).toBe('Dhaka');
    expect(bestAreas([job(1), job(2), job(3, { address: { postalCode: 'L37 2AA' } })])[0]).toMatchObject({ name: 'PR8', jobs: 2 });
  });
  it('averages only jobs with a price', () => {
    const months = averageByMonth([job(1), job(2, { estimateTotalNet: 300 }), job(3, { estimateTotalNet: 0 })], NOW);
    expect(months.at(-1)).toEqual({ label: 'Dec', value: 200 });
    expect(months).toHaveLength(6);
  });
});

describe('days', () => {
  it('counts jobs added on each day and leaves days to come empty', () => {
    const weeks = addedByDay([job(1), job(2), job(3, { createdAt: '2026-12-14T09:00:00' })], NOW);
    expect(weeks.map((week) => week.label)).toEqual(['23 Nov', '30 Nov', '7 Dec', '14 Dec', '21 Dec']);
    expect(weeks[4].days).toEqual([0, 2, 0, 0, 0, null, null]);
    expect(busiestDay(weeks)).toBe('Tuesday');
    expect(busiestDay(addedByDay([], NOW))).toBeNull();
  });
  it('adds up what is booked for the next seven days', () => {
    const days = nextDays([{ jobId: 1, scheduledTime: '2026-12-25T10:00:00' }, { jobId: 2, scheduledTime: '2026-12-31' }, { jobId: 3, scheduledTime: 'next week' }], [job(1), job(2)], NOW);
    expect(days.map((day) => day.jobs)).toEqual([1, 0, 0, 0, 0, 0, 1]);
    expect(days[0]).toMatchObject({ label: 'Fri', date: '25', value: 100 });
  });
  it('says how long in plain words', () => {
    const now = new Date(2026, 11, 25, 12).getTime();
    expect([howLong('2026-12-25T11:59:00', now), howLong('2026-12-25T10:00:00', now), howLong('2026-12-23T10:00:00', now), howLong()]).toEqual(['1 minute', '2 hours', '2 days', '']);
  });
});

describe('invoices', () => {
  const list = [{ createdAt: '2026-12-03T10:00:00', totalNet: 50, grandTotal: 60 }, { createdAt: '2026-11-03T10:00:00', totalNet: 80 }, { createdAt: '2025-12-03T10:00:00', totalNet: 30 }];
  it('compares each month with the same month last year', () => {
    const months = invoicedByMonth(list, NOW);
    expect(months[11]).toMatchObject({ label: 'Dec', now: 50, before: 30, ahead: false });
    expect(runningTotal(months)[11]).toMatchObject({ now: 130, before: 30 });
  });
  it('compares this month with last month', () => {
    expect(invoicedThisMonth(list, NOW)[0]).toMatchObject({ label: '1 to 7', now: 50, before: 80 });
  });
  it('works on the last day of a long month', () => {
    expect(invoicedByMonth([], new Date(2026, 0, 31)).map((m) => m.label)[1]).toBe('Feb');
    expect(invoicedThisMonth([{ createdAt: '2026-02-03T10:00:00', totalNet: 5 }], new Date(2026, 2, 31))[0].before).toBe(5);
  });
});
