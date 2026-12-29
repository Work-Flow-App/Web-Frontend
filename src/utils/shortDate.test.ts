import { describe, expect, it } from 'vitest';
import { shortDate } from './shortDate';

describe('shortDate', () => {
  it('writes the month as a word', () => expect(shortDate('2026-12-05T10:00:00')).toBe('5 Dec 2026'));
  it('keeps a bare day on that day', () => expect(shortDate('2027-01-10')).toBe('10 Jan 2027'));
  it('shows a dash when there is no date', () => {
    expect(shortDate(null)).toBe('—');
    expect(shortDate('soon')).toBe('—');
  });
});
