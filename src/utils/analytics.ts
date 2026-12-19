/**
 * Google Analytics 4 for the web app.
 *
 * Switched on by VITE_GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX). With no ID, or on localhost,
 * every function here does nothing, so local work and test deploys stay out of the reports.
 *
 * Privacy: only page paths (never query strings) and event names/labels are sent. No names,
 * emails, customer details or ids go to Google.
 */
import env from '../config/env';

type GtagArgs = unknown[];

declare global {
  interface Window {
    dataLayer?: GtagArgs[];
    gtag?: (...args: GtagArgs) => void;
  }
}

/** Domains that share one visitor across the landing page and the app (cross-domain tracking). */
const LINKER_DOMAINS = ['workfloow.app', 'app.workfloow.app'];

let initialised = false;

const isLocalhost = () => ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

const isEnabled = () => Boolean(env.gaMeasurementId) && !isLocalhost();

/** Loads gtag.js once. Page views are sent by us on each route change, not automatically. */
export function initAnalytics(): void {
  if (initialised || !isEnabled()) return;
  initialised = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the `arguments` object, so a rest parameter will not work here.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(Array.prototype.slice.call(arguments));
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(env.gaMeasurementId)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', env.gaMeasurementId, {
    send_page_view: false,
    linker: { domains: LINKER_DOMAINS, accept_incoming: true },
  });
}

/**
 * Turns /company/jobs/47/details into /company/jobs/:id/details so every job shows up as one
 * page in reports. Query strings (search terms, reset tokens) are dropped.
 */
export function toReportPath(pathname: string): string {
  return pathname.replace(/\/\d+(?=\/|$)/g, '/:id');
}

export function trackPageView(pathname: string): void {
  if (!isEnabled() || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: toReportPath(pathname),
    page_location: `${window.location.origin}${toReportPath(pathname)}`,
    page_title: document.title,
  });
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
