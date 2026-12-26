import { describe, expect, it } from 'vitest';
import { ADDED_CHOICES, addedSays, isWorth, priceTyped, readAdded, readWorth, sameWorth, wasAdded, worthChoices, worthSays, writeRange } from './priceAndDate';

const NOW = new Date('2026-12-26T12:00:00').getTime();
const job = (day: string, price?: number) => ({ createdAt: `${day}T23:30:00`, estimateTotalNet: price });
const money = (value: number) => `£${value.toLocaleString('en-GB')}`;

describe('when it was added', () => {
  it('counts the first and the last day', () => {
    const range = { from: '2026-10-01', to: '2026-10-31' };
    expect(['2026-09-30', '2026-10-01', '2026-10-31', '2026-11-01'].map((day) => wasAdded(job(day), range))).toEqual([false, true, true, false]);
    expect(wasAdded({}, { from: '2026-01-01' })).toBe(false);
  });
  it('says it in words', () => {
    expect(addedSays({ from: '2026-10-01', to: '2026-12-31' }, NOW)).toBe('Last 3 months');
    expect(addedSays({ from: '2026-09-01', to: '2026-10-31' }, NOW)).toBe('September to October');
    expect(addedSays({ from: '2026-11-01', to: '2026-11-30' }, NOW)).toBe('Last month');
    expect(addedSays({ from: '2025-11-01', to: '2026-01-31' }, NOW)).toBe('November 2025 to January 2026');
    expect(addedSays({ from: '2026-10-03', to: '2026-12-26' }, NOW)).toBe('3 Oct to 26 Dec');
    expect(addedSays({ from: '2026-10-03' }, NOW)).toBe('From 3 Oct');
    expect(addedSays({ to: '2025-12-31' }, NOW)).toBe('Until 31 Dec 2025');
  });
  it('knows the months around New Year', () => {
    const january = new Date('2027-01-31T12:00:00').getTime();
    expect(ADDED_CHOICES.map(({ range }) => range(january))).toEqual([
      { from: '2027-01-01', to: '2027-01-31' },
      { from: '2026-12-01', to: '2026-12-31' },
      { from: '2026-11-01', to: '2027-01-31' },
      { from: '2026-08-01', to: '2027-01-31' },
    ]);
  });
});

describe('what it is worth', () => {
  const jobs = [undefined, 0, 250, 250.01, 1000, 1000.01, 1200].map((price) => job('2026-12-01', price));
  it('gives every price one choice', () => expect(worthChoices(jobs).map((range) => jobs.filter((one) => isWorth(one, range)).length)).toEqual([2, 1, 2, 2]));
  it('uses larger steps for a company with larger jobs', () => {
    const last = (...prices: number[]) => worthSays(worthChoices(prices.map((price) => job('2026-12-01', price)))[3], money);
    expect([last(), last(80, 90, 9000), last(700), last(20000, 30000)]).toEqual(['Over £1,000', 'Over £500', 'Over £1,000', 'Over £25,000']);
  });
  it('says it in words', () => {
    expect(worthSays({ min: 0, max: 0 }, money)).toBe('No price yet');
    expect(worthSays({ min: 0.01, max: 250 }, money)).toBe('Up to £250');
    expect(worthSays({ min: 250.01, max: 1000 }, money)).toBe('£250 to £1,000');
    expect(worthSays({ min: 2500.01 }, money)).toBe('Over £2,500');
    expect(worthSays({ min: 300 }, money)).toBe('From £300');
    expect(worthSays({ max: 500 }, money)).toBe('£0 to £500');
  });
  it('reads what was typed', () => expect(['1,250', '1250,50', '£ 90', '', 'abc'].map(priceTyped)).toEqual([1250, 1250.5, 90, undefined, undefined]));
});

describe('the address bar', () => {
  it('keeps a choice after a refresh', () => {
    for (const range of worthChoices([])) expect(sameWorth(readWorth(writeRange(range.min, range.max)), range)).toBe(true);
    expect(readAdded('2026-10-01_')).toEqual({ from: '2026-10-01' });
  });
  it('ignores a broken address', () => expect([readAdded('2026-13-45_'), readAdded('x'), readAdded(null), readWorth('_'), readWorth('a_b')]).toEqual([undefined, undefined, undefined, undefined, undefined]));
});
