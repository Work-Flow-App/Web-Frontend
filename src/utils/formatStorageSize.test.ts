import { describe, expect, it } from 'vitest';
import { formatStorageSize } from './formatStorageSize';

describe('formatStorageSize', () => {
  it('uses decimal units like the plan limits', () => {
    expect(formatStorageSize(5_000_000_000)).toBe('5.0 GB');
    expect(formatStorageSize(250_000_000)).toBe('250 MB');
  });
  it('shows nothing used as 0 MB', () => {
    expect(formatStorageSize(undefined)).toBe('0 MB');
    expect(formatStorageSize(0)).toBe('0 MB');
  });
});
