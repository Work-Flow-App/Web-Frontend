import { describe, expect, it } from 'vitest';
import type { InvoiceResponse, JobResponse } from '../../../../services/api';
import { billsOf, dueOf, isDue, isFound, monthsOf, paramsFrom, sumOf, viewFrom } from './invoiceRules';

const NOW = new Date('2026-12-26T12:00:00').getTime();
const invoice = (id: number, more: object = {}): InvoiceResponse => ({ id, estimateId: id * 10, invoiceNumber: `INV-${id}`, createdAt: '2026-12-10T10:00:00Z', dueDate: '2026-12-28', totalNet: 100, totalVat: 20, grandTotal: 120, lineItems: [{ id: 1, productDescription: 'Boiler service', quantity: 2, unitPrice: 50, netAmount: 100 }], ...more });
const jobs = [{ id: 7, jobRef: 36, estimateId: 10, customerName: 'Priya Shah', clientName: 'Harbour Insurance', templateName: 'Boiler visit' }, { id: 8, jobRef: 37, estimateId: 20, clientName: 'Northside' }] as JobResponse[];

describe('one invoice', () => {
  it('finds its job through the estimate, and is made out to the same name as the PDF', () => {
    const [one, two, three] = billsOf([invoice(1), invoice(2), invoice(3)], jobs).reverse();
    expect(one).toMatchObject({ customer: 'Priya Shah', job: { id: 7, no: '36', work: 'Boiler visit' }, month: '2026-12' });
    expect(two.customer).toBe('Northside');
    expect(three).toMatchObject({ customer: '', job: undefined });
  });
  it('comes newest first', () => expect(billsOf([invoice(1), invoice(3, { createdAt: '2026-11-01T10:00:00Z' }), invoice(2)], []).map(({ id }) => id)).toEqual([2, 1, 3]));
  it('says when it is due, and never that it is late', () => {
    const say = (dueDate?: string) => dueOf(billsOf([invoice(1, { dueDate })], [])[0], NOW).text;
    expect(['2026-12-26', '2026-12-27', '2027-01-02', '2027-01-03', '2026-12-25', undefined].map(say)).toEqual(['Due today', 'Due tomorrow', 'Due in 7 days', 'Due 3 Jan 2027', 'Due 25 Dec', 'No due date']);
  });
});

describe('finding', () => {
  const [bill] = billsOf([invoice(1, { reference: 'PO 7781' })], jobs);
  it('looks at the number, names, job, reference and work', () => {
    for (const typed of ['inv-1', 'priya', 'job 36', '36', 'harbour', 'po 77', 'boiler service', ' ']) expect(isFound(bill, typed)).toBe(true);
    expect(isFound(bill, 'drain')).toBe(false);
  });
  it('knows what is due soon and what has passed', () => {
    const due = (dueDate?: string) => billsOf([invoice(1, { dueDate })], [])[0];
    expect(['2026-12-25', '2026-12-26', '2027-01-02', '2027-01-03', undefined].map((day) => [isDue(due(day), 'soon', NOW), isDue(due(day), 'passed', NOW)])).toEqual([[false, true], [true, false], [true, false], [false, false], [false, false]]);
  });
  it('keeps the view in the address bar', () => {
    const view = { search: 'tom', month: '2026-11', due: 'soon' as const };
    expect(viewFrom(paramsFrom(view))).toEqual(view);
    expect(viewFrom(new URLSearchParams('month=2026-13&due=late'))).toEqual({ search: '' });
  });
});

describe('the months', () => {
  it('shows six when the company is new', () => expect(monthsOf([], NOW).map(({ short }) => short)).toEqual(['July', 'August', 'September', 'October', 'November', 'December']));
  it('goes back to the first invoice', () => {
    const months = monthsOf(billsOf([invoice(1), invoice(2), invoice(3, { createdAt: '2025-11-03T10:00:00Z' })], []), NOW);
    expect(months).toHaveLength(14);
    expect(months[0]).toMatchObject({ key: '2025-11', short: 'Nov 2025', total: 120, count: 1 });
    expect(months[13]).toMatchObject({ key: '2026-12', total: 240, count: 2 });
  });
  it('adds up', () => expect(sumOf(billsOf([invoice(1), invoice(2)], []))).toBe(240));
});
