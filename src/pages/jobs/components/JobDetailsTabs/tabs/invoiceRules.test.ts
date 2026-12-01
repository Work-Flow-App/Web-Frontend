import { describe, it, expect } from 'vitest';
import { hasBillTo, invoiceBlockers, isApproved, localDateString, type InvoiceCheck } from './invoiceRules';

const APPROVED = { status: 'APPROVED' as const };
const AVAILABLE = { status: 'AVAILABLE' as const };
const WAITING = { status: 'WAITING_APPROVAL' as const };

const check = (overrides: Partial<InvoiceCheck> = {}): InvoiceCheck => ({
  lineItems: [APPROVED],
  dueDate: '2026-12-15',
  job: { customerId: 7 },
  today: '2026-12-01',
  ...overrides,
});

describe('invoiceBlockers', () => {
  it('allows an approved item, a due date and a customer', () => {
    expect(invoiceBlockers(check())).toEqual([]);
  });

  it('allows billing the client when the job has no customer', () => {
    expect(invoiceBlockers(check({ job: { clientId: 4 } }))).toEqual([]);
  });

  it('allows a due date of today', () => {
    expect(invoiceBlockers(check({ dueDate: '2026-12-01' }))).toEqual([]);
  });

  it('blocks a job with no customer or client', () => {
    expect(invoiceBlockers(check({ job: {} }))).toEqual([
      'Add a customer or client to this job: the invoice needs someone to bill.',
    ]);
  });

  it('blocks items that are not approved, counting them', () => {
    expect(invoiceBlockers(check({ lineItems: [APPROVED, AVAILABLE] }))).toEqual([
      '1 line item is not approved yet. Only approved items can be invoiced.',
    ]);
    expect(invoiceBlockers(check({ lineItems: [AVAILABLE, WAITING] }))).toEqual([
      '2 line items are not approved yet. Only approved items can be invoiced.',
    ]);
  });

  it('blocks when no items are selected', () => {
    expect(invoiceBlockers(check({ lineItems: [] }))).toEqual(['Select at least one approved line item.']);
  });

  it('blocks a missing or past due date', () => {
    expect(invoiceBlockers(check({ dueDate: '' }))).toEqual(['Choose a due date.']);
    expect(invoiceBlockers(check({ dueDate: '2026-11-30' }))).toEqual(['The due date cannot be in the past.']);
  });

  it('lists every problem at once', () => {
    expect(invoiceBlockers(check({ lineItems: [WAITING], dueDate: '', job: {} }))).toHaveLength(3);
  });
});

describe('helpers', () => {
  it('isApproved accepts only APPROVED', () => {
    expect([APPROVED, AVAILABLE, WAITING, { status: 'INVOICED' as const }, {}].map(isApproved)).toEqual([
      true, false, false, false, false,
    ]);
  });

  it('hasBillTo needs a customer or a client', () => {
    expect(hasBillTo({ customerId: 1 })).toBe(true);
    expect(hasBillTo({ clientId: 1 })).toBe(true);
    expect(hasBillTo({})).toBe(false);
  });

  it('localDateString formats the local date with zero padding', () => {
    expect(localDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
