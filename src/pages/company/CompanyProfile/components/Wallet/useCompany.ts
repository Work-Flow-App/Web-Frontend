import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrency } from '../../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { companyService } from '../../../../../services/api';
import { queries } from '../../../../../services/queries';
import { extractErrorMessage } from '../../../../../utils/errorHandler';
import { problemsIn, requestOf, valuesOf, type FieldKey, type Problems, type Values } from './company';

/** The company's details, what was typed over them, and saving. */
export const useCompany = () => {
  const client = useQueryClient();
  const query = useQuery(queries.companyProfile());
  const { refreshCurrency } = useCurrency();
  const { showSuccess, showError } = useSnackbar();
  const [typed, setTyped] = useState<Partial<Values>>({});
  const [problems, setProblems] = useState<Problems>({});
  const [saving, setSaving] = useState(false);
  const [switching, setSwitching] = useState(false);

  const profile = query.data;
  const saved = valuesOf(profile ?? {});
  const values: Values = { ...saved, ...typed };
  const changed = (Object.keys(typed) as FieldKey[]).some((key) => values[key] !== saved[key]);

  return {
    profile,
    loading: query.isLoading,
    failed: query.isError && !profile,
    retry: () => void query.refetch(),
    values,
    problems,
    changed,
    saving,
    switching,
    change: (key: FieldKey, text: string) => {
      setTyped((now) => ({ ...now, [key]: text }));
      setProblems((now) => ({ ...now, [key]: undefined }));
    },
    undo: () => {
      setTyped({});
      setProblems({});
    },
    /** The problems found, or nothing when it's saved. */
    save: async (): Promise<Problems | 'failed' | null> => {
      const found = problemsIn(values);
      setProblems(found);
      if (Object.keys(found).length) return found;
      setSaving(true);
      try {
        const { data } = await companyService.updateProfile(requestOf(values));
        client.setQueryData(queries.companyProfile().queryKey, data);
        setTyped({});
        refreshCurrency();
        showSuccess('Saved');
        return null;
      } catch (error) {
        showError(extractErrorMessage(error, 'Couldn’t save your details. Please try again.'));
        return 'failed';
      } finally {
        setSaving(false);
      }
    },
    showWebPage: async (on: boolean) => {
      setSwitching(true);
      try {
        const { data } = await companyService.setPublicProfileVisibility(on);
        client.setQueryData(queries.companyProfile().queryKey, (now) => now && { ...now, publicProfileEnabled: data.publicProfileEnabled ?? on });
      } catch (error) {
        showError(extractErrorMessage(error, 'Couldn’t switch your web page. Please try again.'));
      } finally {
        setSwitching(false);
      }
    },
  };
};
export type Company = ReturnType<typeof useCompany>;
