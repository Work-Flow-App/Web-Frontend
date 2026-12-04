import { describe, it, expect } from 'vitest';
import { PHONE_FIELD_MARKER, isPhoneField } from './customPhoneField';

describe('isPhoneField', () => {
  it('returns true only when jobFieldType is TEXT and options is the phone marker', () => {
    expect(isPhoneField({ jobFieldType: 'TEXT', options: PHONE_FIELD_MARKER })).toBe(true);
  });

  it('returns false for plain TEXT fields without the marker', () => {
    expect(isPhoneField({ jobFieldType: 'TEXT' })).toBe(false);
    expect(isPhoneField({ jobFieldType: 'TEXT', options: '' })).toBe(false);
  });

  it('returns false when another jobFieldType carries the marker', () => {
    expect(isPhoneField({ jobFieldType: 'NUMBER', options: PHONE_FIELD_MARKER })).toBe(false);
    expect(isPhoneField({ jobFieldType: 'JSON', options: PHONE_FIELD_MARKER })).toBe(false);
  });

  it('returns false for null or undefined', () => {
    expect(isPhoneField(null)).toBe(false);
    expect(isPhoneField(undefined)).toBe(false);
  });
});
