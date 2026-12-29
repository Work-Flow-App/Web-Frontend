import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { subscriptionService } from '../services/api/subscription';
import type { SubscriptionStatusResponse } from '../services/api/subscription';
import { useAuth } from './AuthContext';
import { httpStatusOf } from '../utils/httpStatus';

export interface SubscriptionContextValue {
  status: SubscriptionStatusResponse | null;
  isLoading: boolean;
  /** True when the server couldn't be asked, so a missing status means nothing */
  failed: boolean;
  refresh: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export const useSubscription = (): SubscriptionContextValue => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
};

interface SubscriptionProviderProps {
  children: ReactNode;
}

export const SubscriptionProvider = ({ children }: SubscriptionProviderProps) => {
  const { accessToken, userRole } = useAuth();
  const signedIn = Boolean(accessToken);
  const [status, setStatus] = useState<SubscriptionStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async (): Promise<void> => {
    if (!signedIn || (userRole !== 'ROLE_COMPANY' && userRole !== 'COMPANY')) return;
    try {
      const { data } = await subscriptionService.getStatus();
      setStatus(data);
      setFailed(false);
    } catch (error) {
      // 404 and 402 are answers: there is no subscription (402 is redirected by the API client).
      // Anything else means we don't know, and must not be shown as "no subscription".
      const code = httpStatusOf(error);
      setFailed(code !== 404 && code !== 402);
    }
  }, [signedIn, userRole]);

  useEffect(() => {
    setIsLoading(true);
    refresh().finally(() => setIsLoading(false));
  }, [refresh]);

  const value: SubscriptionContextValue = {
    status,
    isLoading,
    failed,
    refresh,
  };

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
};
