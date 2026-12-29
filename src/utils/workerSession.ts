import { getErrorStatus } from './authFlow';
import { isWorkerRole } from './roles';

const WORKER_SESSION_ENDED_MESSAGE = 'not a registered worker';

let isHandlingSessionEnd = false;

interface ErrorWithMessage {
  message?: unknown;
  response?: {
    data?: {
      message?: unknown;
    };
  };
}

function getBackendMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return '';
  const err = error as ErrorWithMessage;
  const responseMsg = err.response?.data?.message;
  if (typeof responseMsg === 'string') return responseMsg;
  if (typeof err.message === 'string') return err.message;
  return '';
}

/**
 * After an upgrade or permanent delete, a worker's existing access token remains valid
 * for up to 15 minutes while worker endpoints return 404 "Current user is not a registered worker".
 */
export function isWorkerSessionEndedError(
  error: unknown,
  userRole: string | null | undefined
): boolean {
  if (!isWorkerRole(userRole)) return false;
  if (getErrorStatus(error) !== 404) return false;
  return getBackendMessage(error).toLowerCase().includes(WORKER_SESSION_ENDED_MESSAGE);
}

/**
 * Runs the logout/redirect callback once even if multiple parallel requests fail at once.
 */
export function handleWorkerSessionEnded(onSessionEnded: () => void): boolean {
  if (isHandlingSessionEnd) return false;
  isHandlingSessionEnd = true;
  onSessionEnded();
  return true;
}

export function resetWorkerSessionEndedGuard(): void {
  isHandlingSessionEnd = false;
}
