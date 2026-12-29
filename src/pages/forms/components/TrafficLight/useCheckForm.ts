import { useCallback, useState } from 'react';
import dayjs from 'dayjs';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../../contexts/AuthContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { formService } from '../../../../services/api';
import type { FormSubmissionResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { decodeJWT } from '../../../../utils/jwt';
import { checkedByField } from './lights';

const KEY = 'workfloow.forms.checked';
const MOST_KEPT = 500;

const read = (): Set<number> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((id): id is number => typeof id === 'number') : []);
  } catch {
    return new Set();
  }
};

/**
 * Marks a form with a "No" as checked. It goes into the form's own "Checked by" question when it has
 * one, so everyone sees it. Otherwise the API has nowhere to keep it and only this browser remembers.
 */
export const useCheckForm = () => {
  const client = useQueryClient();
  const { accessToken } = useAuth();
  const { showSuccess, showError } = useSnackbar();
  const [checkedHere, setCheckedHere] = useState<ReadonlySet<number>>(read);
  const [checking, setChecking] = useState<number | null>(null);

  const check = useCallback(
    async (form: FormSubmissionResponse) => {
      const field = checkedByField(form);
      if (field?.fieldId === undefined) {
        const next = new Set(checkedHere).add(form.id!);
        setCheckedHere(next);
        try {
          localStorage.setItem(KEY, JSON.stringify([...next].slice(-MOST_KEPT)));
        } catch {
          // Storage is full or blocked: it stays checked until the page is reloaded
        }
        showSuccess('Marked as checked');
        return;
      }
      setChecking(form.id!);
      try {
        const who = (accessToken && decodeJWT(accessToken)?.sub) || 'Office';
        await formService.updateValues(form.id!, [{ fieldId: field.fieldId, stringValue: `${who}, ${dayjs().format('D MMM YYYY')}` }]);
        await client.invalidateQueries({ queryKey: queries.formSubmissions().queryKey });
        showSuccess('Marked as checked');
      } catch (error) {
        showError(extractErrorMessage(error, "Couldn't save that. Please try again."));
      } finally {
        setChecking(null);
      }
    },
    [accessToken, checkedHere, client, showError, showSuccess]
  );

  return { checkedHere, checking, check };
};
