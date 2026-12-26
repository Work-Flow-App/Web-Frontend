import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCompanyRole } from '../contexts/CompanyRoleContext';
import { queries } from '../services/queries';

/** A username as a person's name, from what the app has loaded already. It asks the server for nothing. */
export const useNameOf = () => {
  const { members } = useCompanyRole();
  const { data: workers } = useQuery({ ...queries.workers(), enabled: false });
  const names = useMemo(
    () => new Map([...(workers ?? []), ...members].flatMap(({ username, name }) => (username && name ? [[username.toLowerCase(), name] as const] : []))),
    [workers, members]
  );
  return useCallback((username: string) => names.get(username.toLowerCase()) ?? username, [names]);
};
