import { useState } from 'react';
import { Button } from '../UI/Button';
import { getAnalyticsConsent, isAnalyticsAvailable, setAnalyticsConsent } from '../../utils/analytics';
import * as S from './CookieConsent.styles';

/**
 * Asks once before Google Analytics is loaded. Shown only where analytics is set up, and only
 * until the visitor chooses.
 */
export const CookieConsent: React.FC = () => {
  const [open, setOpen] = useState(() => isAnalyticsAvailable() && getAnalyticsConsent() === null);
  if (!open) return null;

  const choose = (value: 'granted' | 'denied') => {
    setAnalyticsConsent(value);
    setOpen(false);
  };

  return (
    <S.Root role="region" aria-label="Cookie choice">
      <S.Text>
        Can we use Google Analytics cookies to see which pages are used? It helps us improve Workfloow. No customer
        or job details are sent.
      </S.Text>
      <S.Actions>
        <Button variant="outlined" size="small" onClick={() => choose('denied')}>
          No thanks
        </Button>
        <Button size="small" onClick={() => choose('granted')}>
          Allow analytics
        </Button>
      </S.Actions>
    </S.Root>
  );
};
