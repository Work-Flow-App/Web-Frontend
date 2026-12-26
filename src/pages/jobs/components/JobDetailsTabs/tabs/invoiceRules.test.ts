import { describe, it, expect } from 'vitest';
import { hasBillTo, isApproved, localDateString } from './invoiceRules';

const APPROVED = { status: 'APPROVED' as const };
const AVAILABLE = { status: 'AVAILABLE' as const };
const WAITING = { status: 'WAITING_APPROVAL' as const };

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
