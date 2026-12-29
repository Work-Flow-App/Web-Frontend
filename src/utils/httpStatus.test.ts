import { describe, expect, it } from 'vitest';
import { isMissingRecordError } from './httpStatus';

describe('isMissingRecordError', () => {
  it('treats 404, 403 and 400 as a missing record', () => {
    expect(isMissingRecordError({ response: { status: 404 } })).toBe(true);
    expect(isMissingRecordError({ response: { status: 403 } })).toBe(true);
    expect(isMissingRecordError({ response: { status: 400 } })).toBe(true);
  });
  it('treats server errors and no answer as a failed load', () => {
    expect(isMissingRecordError({ response: { status: 500 } })).toBe(false);
    expect(isMissingRecordError(new Error('Network Error'))).toBe(false);
    expect(isMissingRecordError(null)).toBe(false);
  });
});
