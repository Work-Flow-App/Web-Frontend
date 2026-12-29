import { useCallback, useMemo } from 'react';
import { useAuth } from '../../../../contexts/AuthContext';
import { decodeJWT } from '../../../../utils/jwt';

/** Whether a username is the signed-in person's. The token carries the username, not the user id. */
export const useIsMe = () => {
  const { accessToken } = useAuth();
  const mine = useMemo(() => (accessToken ? decodeJWT(accessToken)?.sub?.toLowerCase() : undefined), [accessToken]);
  return useCallback((username?: string) => mine !== undefined && username?.toLowerCase() === mine, [mine]);
};
