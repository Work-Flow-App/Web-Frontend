import { describe, expect, it } from 'vitest';
import { addedFrom, addedSays, countIn, isWorth, lastMonths, litMonths, litPrices, monthBars, pressBar, priceBars, priceTyped, readAdded, readWorth, wasAdded, worthFrom, worthSays, writeRange } from './priceAndDate';

const NOW = new Date('2026-12-26T12:00:00').getTime();
const job = (day: string, price?: number) => ({ createdAt: `${day}T23:30:00`, estimateTotalNet: price });
const money = (value: number) => `£${value.toLocaleString('en-GB')}`;

describe('when it was added', () => {
  it('counts the first and the last day', () => {
    const range = { from: '2026-10-01', to: '2026-10-31' };
    expect(['2026-09-30', '2026-10-01', '2026-10-31', '2026-11-01'].map((day) => wasAdded(job(day), range))).toEqual([false, true, true, false]);
    expect(wasAdded({}, { from: '2026-01-01' })).toBe(false);
  });
  it('shows the last 12 months', () => {
    const bars = monthBars([job('2026-02-01')], NOW);
    expect(bars.map(({ label }) => label[0])).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  });
  it('puts older jobs in the first bar, so none is left out', () => {
    const jobs = [job('2024-05-01'), job('2026-01-31'), job('2026-02-01'), job('2026-12-26')];
    const bars = monthBars(jobs, NOW);
    expect(bars).toHaveLength(12);
    expect(bars[0]).toMatchObject({ label: ['Older'], range: { to: '2026-01-31' } });
    expect(countIn(jobs, bars, wasAdded)).toEqual([2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  });
  it('says it in words', () => {
    expect(addedSays({ from: '2026-10-01', to: '2026-12-31' }, NOW)).toBe('October to December');
    expect(addedSays({ from: '2026-11-01', to: '2026-11-30' }, NOW)).toBe('November');
    expect(addedSays({ from: '2025-11-01', to: '2026-01-31' }, NOW)).toBe('November 2025 to January 2026');
    expect(addedSays({ from: '2026-10-03', to: '2026-12-26' }, NOW)).toBe('3 Oct to 26 Dec');
    expect(addedSays({ from: '2026-10-03' }, NOW)).toBe('From 3 Oct');
    expect(addedSays({ to: '2025-12-31' }, NOW)).toBe('Until 31 Dec 2025');
  });
  it('knows the last 3 months, also in January', () => expect(lastMonths(3, new Date('2027-01-31T12:00:00').getTime())).toEqual({ from: '2026-11-01', to: '2027-01-31' }));
});

describe('what it is worth', () => {
  const jobs = [undefined, 0, 250, 250.01, 500, 2500, 2501].map((price) => job('2026-12-01', price));
  it('puts every price in one bar', () => expect(countIn(jobs, priceBars(jobs, money), isWorth)).toEqual([2, 1, 2, 0, 1, 1]));
  it('uses larger steps for a company with larger jobs', () => {
    expect(priceBars([job('2026-12-01', 80)], money)[1].name).toBe('Up to £100');
    expect(priceBars([job('2026-12-01', 40000)], money)[5].name).toBe('Over £50,000');
    expect(priceBars([], money)[1].name).toBe('Up to £250');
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

describe('pressing bars', () => {
  it('takes one, then everything up to the next, and lets go of the only one', () => {
    expect(pressBar(null, 9)).toEqual([9, 9]);
    expect(pressBar([9, 9], 11)).toEqual([9, 11]);
    expect(pressBar([9, 11], 7)).toEqual([7, 11]);
    expect(pressBar([9, 11], 10)).toEqual([10, 10]);
    expect(pressBar([10, 10], 10)).toBeNull();
  });
  it('lights the same bars again after a refresh', () => {
    const months = monthBars([job('2024-01-01')], NOW);
    const prices = priceBars([job('2026-12-01', 900)], money);
    for (const ends of [[0, 0], [0, 3], [9, 11], [4, 4]] as [number, number][]) {
      const { from, to } = addedFrom(months, ends);
      expect(litMonths(months, readAdded(writeRange(from, to))!)).toEqual(ends);
    }
    for (const ends of [[0, 0], [0, 2], [1, 1], [2, 4], [5, 5]] as [number, number][]) {
      const { min, max } = worthFrom(prices, ends);
      expect(litPrices(prices, readWorth(writeRange(min, max))!)).toEqual(ends);
    }
  });
  it('ignores a broken address', () => expect([readAdded('2026-13-45_'), readAdded('x'), readAdded(null), readWorth('_'), readWorth('a_b')]).toEqual([undefined, undefined, undefined, undefined, undefined]));
});
