import { describe, expect, it } from 'vitest';
import { dateText, dayFromNow, emptyItem, formOf, isSame, itemProblem, toNumber, totalOfForm, totalsOf, usualVat } from './estimate';

describe('toNumber', () => {
  it.each([['12.50', 12.5], ['£1,250.50', 1250.5], ['1,250', 1250], ['1,5', 1.5], ['  40 ', 40], ['', null], ['abc', null]])('%s', (typed, value) => expect(toNumber(typed)).toBe(value));
});

describe('sums', () => {
  it('round to the penny like the server', () => {
    expect(totalOfForm({ name: '', code: '', price: '33.33', quantity: '1.5', vat: '20' })).toEqual({ net: 50, vat: 10, gross: 60 });
  });
  it('add up without stray fractions', () => {
    expect(totalsOf([{ netAmount: 0.1, vatAmount: 0, totalAmount: 0.1 }, { netAmount: 0.2, vatAmount: 0, totalAmount: 0.2 }]).net).toBe(0.3);
  });
});

describe('itemProblem', () => {
  const good = { name: 'Paint', code: 'P1', price: '10', quantity: '2', vat: '20' };
  it('accepts a good item, a free one included', () => {
    expect(itemProblem(good)).toBe('');
    expect(itemProblem({ ...good, price: '0' })).toBe('');
  });
  it('asks for what is missing', () => {
    expect(itemProblem({ ...good, name: ' ' })).toContain('what the item');
    expect(itemProblem({ ...good, price: '' })).toContain('price');
    expect(itemProblem({ ...good, quantity: '0' })).toContain('more than zero');
    expect(itemProblem({ ...good, vat: '120' })).toContain('VAT');
    expect(itemProblem({ ...good, code: '' })).toContain('code');
  });
});

it('usualVat is the most common rate, or none', () => {
  expect(usualVat([{ vatRate: 20 }, { vatRate: 0 }, { vatRate: 20 }])).toBe('20');
  expect(usualVat([])).toBe('0');
});

it('isSame ignores how a number is typed', () => {
  const form = formOf({ productDescription: 'A', productCode: 'B', unitPrice: 10, quantity: 1, vatRate: 20 });
  expect(isSame(form, { ...form, price: '10.00' })).toBe(true);
  expect(isSame(form, emptyItem('20'))).toBe(false);
});

it('dates stay on their day', () => {
  expect(dayFromNow(30, new Date(2026, 11, 24, 23, 50))).toBe('2027-01-23');
  expect(dateText('2099-01-18')).toBe('18 Jan 2099');
  expect(dateText('')).toBe('');
});
