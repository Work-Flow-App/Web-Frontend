import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

interface FakeStompConfig {
  onConnect: (frame: unknown) => void;
  onWebSocketClose: (event: unknown) => void;
}

interface FakeStompClient {
  config: FakeStompConfig;
  activations: number;
  deactivations: number;
  failEveryAttempt: boolean;
}

const { getStoredAccessToken, clients } = vi.hoisted(() => ({
  getStoredAccessToken: vi.fn(),
  clients: [] as FakeStompClient[],
}));

vi.mock('./api/client', () => ({
  apiClient: { getStoredAccessToken },
}));

vi.mock('@stomp/stompjs', () => ({
  Client: class {
    activations = 0;
    deactivations = 0;
    failEveryAttempt = false;
    connectHeaders = {};
    subscribe = vi.fn();
    config: FakeStompConfig;
    constructor(config: FakeStompConfig) {
      this.config = config;
      clients.push(this);
    }
    activate() {
      this.activations += 1;
      // Simulates a CORS-blocked handshake: the socket closes without ever connecting.
      if (this.failEveryAttempt) queueMicrotask(() => this.config.onWebSocketClose({ code: 1002 }));
    }
    deactivate() {
      this.deactivations += 1;
      return Promise.resolve();
    }
  },
}));

import {
  buildConnectHeaders,
  createNotificationSocket,
  reconnectDelayMs,
  type RetryConditions,
} from './notificationSocket';

function setup() {
  const conditions = { ready: true, resume: () => {}, listening: false };
  const retryConditions: RetryConditions = {
    canRetryNow: () => conditions.ready,
    onResume: (resume) => {
      conditions.resume = resume;
      conditions.listening = true;
      return () => {
        conditions.listening = false;
      };
    },
  };
  const onError = vi.fn();
  const onReconnect = vi.fn();
  const socket = createNotificationSocket({ onMessage: vi.fn(), onError, onReconnect }, retryConditions);
  const client = clients[clients.length - 1];
  return {
    socket,
    client,
    conditions,
    onError,
    onReconnect,
    close: () => client.config.onWebSocketClose({ code: 1002 }),
    connect: () => client.config.onConnect({}),
  };
}

describe('buildConnectHeaders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns a fresh Authorization header from the currently stored token', () => {
    getStoredAccessToken.mockReturnValue('token-a');
    expect(buildConnectHeaders()).toEqual({ Authorization: 'Bearer token-a' });

    getStoredAccessToken.mockReturnValue('token-b');
    expect(buildConnectHeaders()).toEqual({ Authorization: 'Bearer token-b' });
  });

  it('returns empty headers when there is no stored token', () => {
    getStoredAccessToken.mockReturnValue(null);
    expect(buildConnectHeaders()).toEqual({});
  });
});

describe('reconnectDelayMs', () => {
  it('doubles from 5s and caps at 60s', () => {
    const noJitter = () => 0.5;
    expect([1, 2, 3, 4, 5, 6, 20].map((n) => reconnectDelayMs(n, noJitter))).toEqual([
      5_000, 10_000, 20_000, 40_000, 60_000, 60_000, 60_000,
    ]);
  });

  it('spreads each delay by ±20% so clients do not retry in lockstep', () => {
    expect(reconnectDelayMs(1, () => 0)).toBe(4_000);
    expect(reconnectDelayMs(1, () => 1)).toBe(6_000);
    expect(reconnectDelayMs(10, () => 1)).toBe(72_000);
  });
});

describe('createNotificationSocket reconnects', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('backs off between failed attempts instead of retrying every 5 seconds', async () => {
    const { socket, client, close } = setup();
    socket.start();
    expect(client.activations).toBe(1);

    for (const [delay, attempts] of [[5_000, 2], [10_000, 3], [20_000, 4]]) {
      close();
      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(client.activations).toBe(attempts - 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(client.activations).toBe(attempts);
    }
  });

  it('makes 13 attempts in 10 minutes of failures, where a fixed 5s loop made 120', async () => {
    const { socket, client } = setup();
    client.failEveryAttempt = true;
    socket.start();

    await vi.advanceTimersByTimeAsync(10 * 60_000);

    // 0s, then 5, 15, 35, 75s, then every 60s: 135, 195, … 555s.
    expect(client.activations).toBe(13);
  });

  it('pauses retries while it cannot retry, and resumes as soon as it can', async () => {
    const { socket, client, conditions, close } = setup();
    socket.start();
    conditions.ready = false;
    close();

    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(client.activations).toBe(1);

    conditions.ready = true;
    conditions.resume();
    await vi.advanceTimersByTimeAsync(0);
    expect(client.activations).toBe(2);
  });

  it('retries early on resume and drops the scheduled retry', async () => {
    const { socket, client, conditions, close } = setup();
    socket.start();
    close();

    await vi.advanceTimersByTimeAsync(1_000);
    conditions.resume();
    await vi.advanceTimersByTimeAsync(0);
    expect(client.activations).toBe(2);

    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(client.activations).toBe(2);
  });

  it('ignores resume while connected', async () => {
    const { socket, client, conditions, connect } = setup();
    socket.start();
    connect();

    conditions.resume();
    await vi.advanceTimersByTimeAsync(0);
    expect(client.activations).toBe(1);
  });

  it('resets the backoff after connecting, and asks for a backfill only after a drop', async () => {
    const { socket, client, onReconnect, close, connect } = setup();
    socket.start();
    connect();
    expect(onReconnect).not.toHaveBeenCalled();

    close();
    await vi.advanceTimersByTimeAsync(5_000);
    close();
    await vi.advanceTimersByTimeAsync(10_000);
    connect();
    expect(onReconnect).toHaveBeenCalledTimes(1);

    close();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(client.activations).toBe(4);
  });

  it('reports each outage once, not once per retry', async () => {
    const { socket, onError, close, connect } = setup();
    socket.start();

    close();
    await vi.advanceTimersByTimeAsync(5_000);
    close();
    await vi.advanceTimersByTimeAsync(10_000);
    close();
    expect(onError).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(20_000);
    connect();
    close();
    expect(onError).toHaveBeenCalledTimes(2);
  });

  it('stop cancels the pending retry and stops listening', async () => {
    const { socket, client, conditions, close } = setup();
    socket.start();
    close();

    await socket.stop();
    close();
    conditions.resume();
    await vi.advanceTimersByTimeAsync(10 * 60_000);

    expect(client.activations).toBe(1);
    expect(conditions.listening).toBe(false);
  });
});
