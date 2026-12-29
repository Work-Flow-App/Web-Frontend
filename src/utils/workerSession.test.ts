import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  isWorkerSessionEndedError,
  handleWorkerSessionEnded,
  resetWorkerSessionEndedGuard,
} from './workerSession';

describe('workerSession', () => {
  beforeEach(() => {
    resetWorkerSessionEndedGuard();
  });

  it('detects 404 "Current user is not a registered worker" for worker roles', () => {
    const error = {
      response: {
        status: 404,
        data: { message: 'Current user is not a registered worker' },
      },
    };
    expect(isWorkerSessionEndedError(error, 'ROLE_WORKER')).toBe(true);
    expect(isWorkerSessionEndedError(error, 'WORKER')).toBe(true);
  });

  it('ignores non-worker roles or unrelated 404s', () => {
    const workerNotFoundError = {
      response: {
        status: 404,
        data: { message: 'Current user is not a registered worker' },
      },
    };
    const other404 = {
      response: {
        status: 404,
        data: { message: 'Worker not found with ID: 12' },
      },
    };

    expect(isWorkerSessionEndedError(workerNotFoundError, 'ROLE_COMPANY')).toBe(false);
    expect(isWorkerSessionEndedError(other404, 'ROLE_WORKER')).toBe(false);
    expect(isWorkerSessionEndedError({ response: { status: 500 } }, 'ROLE_WORKER')).toBe(false);
  });

  it('fires session-ended callback only once across parallel failures', () => {
    const onEnd = vi.fn();
    expect(handleWorkerSessionEnded(onEnd)).toBe(true);
    expect(handleWorkerSessionEnded(onEnd)).toBe(false);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
