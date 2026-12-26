import { describe, expect, it } from 'vitest';
import { normName } from './party';

describe('party helpers', () => {
  it('compares names without case or extra spaces', () => {
    expect(normName('  Dana   Smith ')).toBe('dana smith');
  });
});
