import { describe, it, expect } from 'vitest';
import { extractErrorMessage } from './errorHandler';

describe('extractErrorMessage', () => {
  it('should extract message from API error response', () => {
    const error = {
      response: {
        data: {
          message: 'Invalid credentials',
        },
      },
    };
    expect(extractErrorMessage(error)).toBe('Invalid credentials');
  });

  it('should extract message from error object with message property', () => {
    const error = {
      message: 'Network error',
    };
    expect(extractErrorMessage(error)).toBe('Network error');
  });

  it('should extract message from Error instance', () => {
    const error = new Error('Something went wrong');
    expect(extractErrorMessage(error)).toBe('Something went wrong');
  });

  it('should handle string errors', () => {
    const error = 'Simple error message';
    expect(extractErrorMessage(error)).toBe('Simple error message');
  });

  it('should return default message for null or undefined', () => {
    expect(extractErrorMessage(null)).toBe('An unexpected error occurred. Please try again.');
    expect(extractErrorMessage(undefined)).toBe('An unexpected error occurred. Please try again.');
  });

  it('should return custom default message', () => {
    const customDefault = 'Custom error message';
    expect(extractErrorMessage(null, customDefault)).toBe(customDefault);
  });

  it('should return default message for unknown error types', () => {
    const error = { unknownProperty: 'value' };
    expect(extractErrorMessage(error)).toBe('An unexpected error occurred. Please try again.');
  });

  describe('field reasons the backend sends with "Validation failed"', () => {
    it('shows the reason from a fetch client error instead of "Validation failed"', () => {
      const error = {
        message: 'Validation failed',
        status: 400,
        validationErrors: { password: 'Password must be at least 8 characters' },
      };
      expect(extractErrorMessage(error)).toBe('Password must be at least 8 characters');
    });

    it('shows the reason from an axios error instead of "Validation failed"', () => {
      const error = {
        response: {
          data: { message: 'Validation failed', validationErrors: { username: 'Username must be between 3 and 20 characters' } },
        },
      };
      expect(extractErrorMessage(error)).toBe('Username must be between 3 and 20 characters');
    });

    it('lists every reason, one per line, once each', () => {
      const error = {
        message: 'Validation failed',
        validationErrors: { password: 'Too short', username: 'Too long', other: 'Too short' },
      };
      expect(extractErrorMessage(error)).toBe('Too short\nToo long');
    });

    it('keeps a message that says more than "Validation failed" above the reasons', () => {
      const error = {
        response: { data: { message: 'Could not save the job', validationErrors: ['Title is required'] } },
      };
      expect(extractErrorMessage(error)).toBe('Could not save the job\nTitle is required');
    });

    it('returns the message alone when there are no reasons', () => {
      const error = { message: 'Validation failed', validationErrors: {} };
      expect(extractErrorMessage(error)).toBe('Validation failed');
    });
  });

  it('should explain a Pro-only feature in plain words instead of the plan enum', () => {
    const error = {
      response: { data: { message: 'This feature requires the PROFESSIONAL plan.', code: 'PLAN_UPGRADE_REQUIRED' } },
    };
    expect(extractErrorMessage(error)).toBe('This is a Pro feature. Upgrade to the Professional plan to use it.');
  });
});
