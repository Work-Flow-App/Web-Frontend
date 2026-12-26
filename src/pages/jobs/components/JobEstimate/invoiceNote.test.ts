import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NOTE_LENGTH, bankLines, billToOf, choiceFrom, companyLines, invoiceProblem, lastTicked, noteOf, rememberTicked } from './invoiceNote';

const THANKS = 'Thank you for your business.';

describe('the note', () => {
  it('puts the ticked sentences first, in a fixed order, then the own words, in one paragraph', () => {
    expect(noteOf({ ticked: ['questions', 'thanks'], own: '  See you\n in spring. ' })).toBe(`${THANKS} Any questions? Just reply to the email this came with. See you in spring.`);
    expect(noteOf({ ticked: [], own: ' ' })).toBe('');
  });

  it('comes back from what was saved', () => {
    const choice = { ticked: ['thanks', 'reference'], own: 'See you in spring.' };
    expect(choiceFrom(noteOf(choice))).toEqual(choice);
    expect(choiceFrom('Only my words')).toEqual({ ticked: [], own: 'Only my words' });
  });
});

describe('what was ticked last time', () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) });
  });

  it('starts with a thank you, and is kept for each company', () => {
    expect(lastTicked(1)).toEqual(['thanks']);
    rememberTicked([], 1);
    expect(lastTicked(1)).toEqual([]);
    expect(lastTicked(2)).toEqual(['thanks']);
  });

  it('drops what it does not know', () => {
    localStorage.setItem('workflow:invoice-sentences:1', '["reference","old"]');
    expect(lastTicked(1)).toEqual(['reference']);
    localStorage.setItem('workflow:invoice-sentences:1', '{oops');
    expect(lastTicked(1)).toEqual(['thanks']);
  });
});

describe('names and addresses', () => {
  it('bills the customer, or else the client', () => {
    const customer = { id: 5, name: 'Priya Shah', address: { houseNumber: '14', street: 'Mill Road', city: 'Southport', county: ' ' } };
    const client = { id: 7, name: 'Harbour', address: '1 Quay\r\n\r\nDover' };
    expect(billToOf({ customerId: 5, clientId: 7 }, customer, client)).toEqual({ name: 'Priya Shah', lines: ['14 Mill Road', 'Southport'] });
    expect(billToOf({ clientId: 7 }, null, client)).toEqual({ name: 'Harbour', lines: ['1 Quay', 'Dover'] });
    expect(billToOf({ customerId: 5, customerName: 'Priya' }, null, null)).toEqual({ name: 'Priya', lines: [] });
  });

  it('leaves out what the company has not filled in', () => {
    expect(companyLines({ address: { addressLine1: '1 High Street', town: 'Leeds' } })).toEqual(['1 High Street', 'Leeds']);
    expect(companyLines(undefined)).toEqual([]);
    expect(bankLines({ bankDetails: { bankName: '' } })).toEqual([]);
    expect(bankLines({ bankDetails: { accountNo: '123' } })).toHaveLength(4);
  });
});

describe('what stops an invoice', () => {
  const good = { job: { customerId: 1 }, items: 1, due: '2026-12-26', today: '2026-12-26', note: '' };
  it('is nothing when it is complete, also when due today or billed to a client', () => {
    expect(invoiceProblem(good)).toBe('');
    expect(invoiceProblem({ ...good, job: { clientId: 4 } })).toBe('');
  });
  it.each([
    [{ items: 0 }, 'Tick at least one item'],
    [{ job: {} }, 'Add a customer or client'],
    [{ due: '' }, 'Choose when'],
    [{ due: '2026-12-25' }, 'in the past'],
    [{ note: 'a'.repeat(NOTE_LENGTH + 2) }, '2 letters too long'],
  ])('names what is missing: %o', (change, words) => expect(invoiceProblem({ ...good, ...change })).toContain(words));
});
