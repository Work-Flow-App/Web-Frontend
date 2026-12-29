import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config/env', () => ({ default: { gaMeasurementId: 'G-TEST' }, env: { gaMeasurementId: 'G-TEST' } }));

const store = new Map<string, string>();
const fakeWindow = {
  location: {
    origin: 'https://app.workfloow.app',
    hostname: 'app.workfloow.app',
    pathname: '/signup/worker',
    search: '?token=SECRET123&email=dana@example.com&utm_source=mail',
  },
  dispatchEvent: () => true,
} as unknown as Window & typeof globalThis;
const appended: unknown[] = [];

beforeEach(() => {
  vi.resetModules();
  store.clear();
  appended.length = 0;
  delete fakeWindow.dataLayer;
  delete fakeWindow.gtag;
  vi.stubGlobal('window', fakeWindow);
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
  vi.stubGlobal('document', {
    title: 'Sign up',
    referrer: 'https://app.workfloow.app/verify-email?token=SECRET456',
    createElement: () => ({}),
    head: { appendChild: (el: unknown) => appended.push(el) },
  });
});
afterEach(() => vi.unstubAllGlobals());

const sent = () => (fakeWindow.dataLayer ?? []).map((a) => Array.from(a as ArrayLike<unknown>));

describe('what reaches Google Analytics', () => {
  it('loads nothing before consent, or after "No thanks"', async () => {
    const ga = await import('./analytics');
    ga.initAnalytics();
    ga.setAnalyticsConsent('denied');
    ga.initAnalytics();
    expect(appended).toHaveLength(0);
    expect(fakeWindow.dataLayer).toBeUndefined();
  });

  it('never sends tokens or emails from the address, and sets a safe address before config', async () => {
    const ga = await import('./analytics');
    ga.setAnalyticsConsent('granted');
    ga.initAnalytics();
    ga.trackPageView('/signup/worker', fakeWindow.location.search);
    ga.trackEvent('sign_up', { method: 'password', role: 'worker' });

    const calls = sent();
    expect(JSON.stringify(calls)).not.toMatch(/SECRET|dana|token=/);
    const commands = calls.map((c) => c[0]);
    expect(commands.indexOf('set')).toBeLessThan(commands.indexOf('config'));
    expect(calls.find((c) => c[0] === 'set')?.[1]).toMatchObject({
      page_location: 'https://app.workfloow.app/signup/worker?utm_source=mail',
    });
  });

  it("queues gtag's arguments object, which is the only form gtag.js reads", async () => {
    const ga = await import('./analytics');
    ga.setAnalyticsConsent('granted');
    ga.initAnalytics();
    expect(Object.prototype.toString.call(fakeWindow.dataLayer?.[0])).toBe('[object Arguments]');
  });
});
