import { describe, expect, it } from 'vitest';
import { findExisting, normName, normPhone } from './party';

describe('party helpers', () => {
  it('compares names without case or extra spaces', () => {
    expect(normName('  Dana   Smith ')).toBe('dana smith');
  });
  it('treats +44 and 0 phone numbers as the same', () => {
    expect(normPhone('+44 7700 900123')).toBe(normPhone('07700 900123'));
  });
  it('finds an existing record by phone and skips archived ones', () => {
    const list = [
      { id: 1, name: 'Old', mobile: '07700900123', archived: true },
      { id: 2, name: 'Dana', telephone: '07700900123' },
    ];
    expect(findExisting(list, 'mobile', '+44 7700 900123')?.id).toBe(2);
  });
  it('needs at least two letters before matching a name', () => {
    expect(findExisting([{ id: 1, name: 'D' }], 'name', 'D')).toBeUndefined();
  });
});
