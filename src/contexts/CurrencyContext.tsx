import { createContext, useContext, useCallback, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queries } from '../services/queries';
import { useAuth } from './AuthContext';

interface CurrencyContextValue {
  currencyCode: string;
  currencySymbol: string;
  formatCurrency: (val?: number | null) => string;
}

const DEFAULT_CURRENCY = 'GBP';

const CurrencyContext = createContext<CurrencyContextValue>({
  currencyCode: DEFAULT_CURRENCY,
  currencySymbol: '£',
  formatCurrency: (val) => (val != null ? `£${val.toFixed(2)}` : '—'),
});

export const useCurrency = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const { accessToken, userRole } = useAuth();
  const isCompany = userRole === 'ROLE_COMPANY' || userRole === 'COMPANY';
  // The same saved copy the Company page changes, so a new currency shows everywhere at once
  const { data: profile } = useQuery({ ...queries.companyProfile(), enabled: Boolean(accessToken) && isCompany });
  const currencyCode = profile?.currency || DEFAULT_CURRENCY;

  const formatCurrency = useCallback(
    (val?: number | null): string => {
      if (val == null) return '—';
      try {
        return new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: currencyCode,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(val);
      } catch {
        return val.toFixed(2);
      }
    },
    [currencyCode]
  );

  // The symbol for the company currency, e.g. £, $ or €
  const currencySymbol = (() => {
    try {
      return (
        new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode })
          .formatToParts(0)
          .find((part) => part.type === 'currency')?.value ?? currencyCode
      );
    } catch {
      return currencyCode;
    }
  })();

  return (
    <CurrencyContext.Provider value={{ currencyCode, currencySymbol, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};
