/**
 * Google Analytics 4 for the web app.
 *
 * Switched on by VITE_GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX). With no ID, or on localhost,
 * every function here does nothing, so local work and test deploys stay out of the reports.
 *
 * Consent: nothing loads until the visitor accepts analytics cookies (UK PECR / GDPR). The
 * choice is kept in this browser; see getAnalyticsConsent / setAnalyticsConsent.
 *
 * Privacy: only page paths, campaign tags (utm_*, gclid) and event names/labels are sent. No
 * names, emails, customer details, ids or other query strings go to Google.
 */
import env from '../config/env';

type GtagArgs = unknown[];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
  }
}

export type AnalyticsConsent = 'granted' | 'denied';

const CONSENT_KEY = 'workfloow:analytics-consent';
export const CONSENT_EVENT = 'workfloow:analytics-consent';

export function getAnalyticsConsent(): AnalyticsConsent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(value: AnalyticsConsent): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked: the choice lasts for this visit only
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

/** Domains that share one visitor across the landing page and the app (cross-domain tracking). */
const LINKER_DOMAINS = ['workfloow.app', 'app.workfloow.app'];

let initialised = false;

const isLocalhost = () => ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

/** True when GA is set up for this site (an ID is configured and this is not localhost). */
export const isAnalyticsAvailable = () => Boolean(env.gaMeasurementId) && !isLocalhost();

const isEnabled = () => isAnalyticsAvailable() && getAnalyticsConsent() === 'granted';

/**
 * Loads gtag.js once, only after consent. Page views are sent by us on each route change,
 * not automatically.
 */
export function initAnalytics(): void {
  if (initialised || !isEnabled()) return;
  initialised = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js only reads the `arguments` object itself; a copied array (or a rest parameter)
    // is ignored, so nothing would be recorded.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(env.gaMeasurementId)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  // Must come before 'config': without it GA reads the full address by itself, and
  // invitation, verification and reset links carry secret tokens and emails there.
  window.gtag('set', safePageFields(window.location.pathname, window.location.search));
  window.gtag('config', env.gaMeasurementId, {
    send_page_view: false,
    linker: { domains: LINKER_DOMAINS, accept_incoming: true },
  });
}

/**
 * Turns /company/jobs/47/details into /company/jobs/:id/details so every job shows up as one
 * page in reports.
 */
export function toReportPath(pathname: string): string {
  return pathname.replace(/\/\d+(?=\/|$)/g, '/:id');
}

/** Campaign tags GA needs to credit ads and links. Every other query value is dropped. */
const CAMPAIGN_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid'];

/** Keeps only the campaign tags from a query string, e.g. "?utm_source=x&token=y" → "?utm_source=x". */
export function toCampaignQuery(search: string): string {
  const from = new URLSearchParams(search);
  const kept = new URLSearchParams();
  CAMPAIGN_PARAMS.forEach((key) => {
    const value = from.get(key);
    if (value) kept.set(key, value);
  });
  const query = kept.toString();
  return query ? `?${query}` : '';
}

/** A referring address without its query string or #fragment. */
export function toSafeReferrer(referrer: string): string {
  return referrer.split(/[?#]/)[0];
}

/** The page address as GA may see it: no tokens, emails, search terms or record ids. */
const safePageFields = (pathname: string, search: string) => {
  const path = toReportPath(pathname);
  return {
    page_path: path,
    page_location: `${window.location.origin}${path}${toCampaignQuery(search)}`,
    page_referrer: toSafeReferrer(document.referrer),
  };
};

export function trackPageView(pathname: string, search = ''): void {
  if (!isEnabled() || !window.gtag) return;
  const page = safePageFields(pathname, search);
  // Also becomes the address for every later event (login, sign_up, ...) on this page
  window.gtag('set', page);
  window.gtag('event', 'page_view', { ...page, page_title: document.title });
}

export type AnalyticsEvent =
  | { name: 'login'; params: { method: 'password' | 'google' } }
  | { name: 'sign_up'; params: { method: 'password' | 'google'; role: 'company' | 'worker' | 'company_member' } }
  | { name: 'begin_checkout'; params: { plan_type: string } }
  | { name: 'subscription_started'; params: { plan_type: string; transaction_id?: string } };

export function trackEvent<E extends AnalyticsEvent>(event: E['name'], params: Extract<AnalyticsEvent, { name: E['name'] }>['params']): void {
  if (!isEnabled() || !window.gtag) return;
  window.gtag('event', event, params);
}
