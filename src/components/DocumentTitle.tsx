import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_NAME = 'WorkFloow';
const DEFAULT_TITLE = `${SITE_NAME} | Job management for tradespeople`;

/** Most specific paths first. The first prefix that matches wins. */
const ROUTE_TITLES: Array<[string, string]> = [
  ['/login', 'Log in'],
  ['/signin', 'Log in'],
  ['/signup', 'Sign up'],
  ['/forgot-password', 'Reset your password'],
  ['/reset-password', 'Choose a new password'],
  ['/verify-email', 'Verify your email'],
  ['/resend-verification', 'Resend verification email'],
  ['/public/company', 'Company page'],
  ['/company/profile', 'Company profile'],
  ['/company/workers', 'Team'],
  ['/company/compliance', 'Certificates and checks'],
  ['/company/leave-requests', 'Time off'],
  ['/company/invitations', 'Invitations'],
  ['/company/clients', 'Clients'],
  ['/company/customers', 'Customers'],
  ['/company/settings', 'Settings'],
  ['/company/jobs/templates', 'Job templates'],
  ['/company/jobs/new', 'New job'],
  ['/company/jobs', 'Jobs'],
  ['/company/workflows', 'Workflows'],
  ['/company/assets', 'Equipment'],
  ['/company/maps', 'Map'],
  ['/company/forms', 'Forms'],
  ['/company/line-items', 'Price list'],
  ['/company/invoices', 'Invoices'],
  ['/notifications', 'Notifications'],
  ['/subscribe', 'Choose a plan'],
  ['/subscription', 'Subscription'],
  ['/worker/profile', 'My profile'],
  ['/worker/job-workflows', 'My jobs'],
  ['/worker/steps', 'My steps'],
  ['/worker/assets', 'Equipment'],
  ['/worker/forms', 'Forms'],
  ['/worker', 'My work'],
  ['/company', 'Dashboard'],
];

const getTitleForPath = (pathname: string): string => {
  if (/^\/company\/jobs\/\d+\/edit/.test(pathname)) return `Edit job | ${SITE_NAME}`;
  if (/^\/company\/jobs\/\d+/.test(pathname)) return `Job details | ${SITE_NAME}`;
  const match = ROUTE_TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return match ? `${match[1]} | ${SITE_NAME}` : DEFAULT_TITLE;
};

/** Keeps the browser tab title in step with the page the person is on. Renders nothing. */
export const DocumentTitle: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = getTitleForPath(pathname);
  }, [pathname]);

  return null;
};
