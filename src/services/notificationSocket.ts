import { Client, type IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { env } from '../config/env';
import { apiClient } from './api/client';
import type { NotificationResponse } from '../../workflow-api';

export interface NotificationSocketOptions {
  onMessage: (notification: NotificationResponse) => void;
  /** STOMP errors, unreadable messages, and the first dropped connection of each outage. */
  onError?: (error: unknown) => void;
  /** Called when the socket connects again after being down: pushes sent meanwhile were missed. */
  onReconnect?: () => void;
}

export interface NotificationSocket {
  start: () => void;
  stop: () => Promise<void>;
}

/** When a retry may run, and how to hear that it may run again. Browser defaults below. */
export interface RetryConditions {
  canRetryNow: () => boolean;
  /** Calls `resume` whenever a paused retry may run again; returns an unsubscribe function. */
  onResume: (resume: () => void) => () => void;
}

const NOTIFICATIONS_DESTINATION = '/user/queue/notifications';

// First retry after ~5s, doubling up to ~1 min. Jitter keeps tabs that lost the connection
// at the same moment (an API restart) from retrying in lockstep.
export const BASE_RECONNECT_DELAY_MS = 5_000;
export const MAX_RECONNECT_DELAY_MS = 60_000;
const JITTER_RATIO = 0.2;

export function reconnectDelayMs(failures: number, random: () => number = Math.random): number {
  const doublings = Math.max(0, failures - 1);
  const delay = Math.min(MAX_RECONNECT_DELAY_MS, BASE_RECONNECT_DELAY_MS * 2 ** doublings);
  return Math.round(delay * (1 - JITTER_RATIO + 2 * JITTER_RATIO * random()));
}

// Retrying from a hidden tab or while offline only repeats a failing request.
const browserRetryConditions: RetryConditions = {
  canRetryNow: () => document.visibilityState === 'visible' && navigator.onLine,
  onResume: (resume) => {
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    return () => {
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
    };
  },
};

export function buildConnectHeaders(): Record<string, string> {
  const token = apiClient.getStoredAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function createNotificationSocket(
  options: NotificationSocketOptions,
  retryConditions: RetryConditions = browserRetryConditions
): NotificationSocket {
  let running = false;
  // Closed connections since the last successful one: drives the backoff.
  let failures = 0;
  let missedPushes = false;
  // A retry is scheduled or paused, and no connection attempt is in flight.
  let retryDue = false;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let stopListening: (() => void) | undefined;

  const clearRetry = () => {
    retryDue = false;
    clearTimeout(retryTimer);
    retryTimer = undefined;
  };

  const client = new Client({
    webSocketFactory: () => new SockJS(`${env.apiBaseUrl}/ws-notifications`),
    // Reconnects are scheduled below (backoff, paused while hidden or offline) instead of
    // by stompjs, whose loop retries at a fixed interval forever.
    reconnectDelay: 0,
    beforeConnect: () => {
      client.connectHeaders = buildConnectHeaders();
    },
    onConnect: () => {
      failures = 0;
      client.subscribe(NOTIFICATIONS_DESTINATION, (message: IMessage) => {
        try {
          const notification = JSON.parse(message.body) as NotificationResponse;
          options.onMessage(notification);
        } catch (error) {
          options.onError?.(error);
        }
      });
      if (missedPushes) {
        missedPushes = false;
        options.onReconnect?.();
      }
    },
    onStompError: (frame) => {
      options.onError?.(frame);
    },
    onWebSocketClose: (event) => {
      if (!running) return;
      failures += 1;
      missedPushes = true;
      // Every retry of an outage fails the same way; report it once.
      if (failures === 1) options.onError?.(event);
      scheduleRetry(reconnectDelayMs(failures));
    },
  });

  const reconnect = async () => {
    clearRetry();
    // With reconnectDelay 0 the client stays active after a close; cycle it to open a new socket.
    await client.deactivate();
    if (running) client.activate();
  };

  const scheduleRetry = (delay: number) => {
    clearTimeout(retryTimer);
    retryDue = true;
    retryTimer = setTimeout(() => {
      retryTimer = undefined;
      // Otherwise the retry stays due until resumeRetry runs.
      if (retryConditions.canRetryNow()) void reconnect();
    }, delay);
  };

  // Back in view or online: retry now rather than wait out the backoff.
  const resumeRetry = () => {
    if (running && retryDue && retryConditions.canRetryNow()) void reconnect();
  };

  return {
    start: () => {
      if (running) return;
      running = true;
      failures = 0;
      missedPushes = false;
      stopListening = retryConditions.onResume(resumeRetry);
      client.activate();
    },
    stop: () => {
      running = false;
      clearRetry();
      stopListening?.();
      stopListening = undefined;
      return client.deactivate();
    },
  };
}
