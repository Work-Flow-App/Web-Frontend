import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CONSENT_EVENT, getAnalyticsConsent, initAnalytics, trackPageView } from '../utils/analytics';

/**
 * Sends a page view to Google Analytics each time the route changes, once the visitor has
 * agreed to analytics cookies. Renders nothing.
 */
export const AnalyticsTracker: React.FC = () => {
  const { pathname, search } = useLocation();
  const [consent, setConsent] = useState(getAnalyticsConsent);

  useEffect(() => {
    const onChange = () => setConsent(getAnalyticsConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  useEffect(() => {
    if (consent === 'granted') initAnalytics();
  }, [consent]);

  useEffect(() => {
    if (consent === 'granted') trackPageView(pathname, search);
    // Page views follow the path; a changed query alone (filters, search) is not a new page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, consent]);

  return null;
};
