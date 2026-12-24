import { useCallback, useMemo } from 'react';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import type { JobWorkflowStepResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { mergeMessages } from './messages';

/** All the messages and files on a job. The API keeps them per step, so each step is asked in turn. */
export const useJobMessages = (steps: JobWorkflowStepResponse[]) => {
  const queryClient = useQueryClient();
  const saved = useMemo(() => steps.filter((step) => step.id !== undefined), [steps]);
  const { perStep, isLoading, isError } = useQueries({
    queries: saved.map((step) => queries.stepTimeline(step.id!)),
    combine: (results) => ({
      perStep: results.map((result) => result.data),
      isLoading: results.some((result) => result.isLoading),
      isError: results.some((result) => result.isError),
    }),
  });
  const messages = useMemo(() => mergeMessages(saved, perStep), [saved, perStep]);

  /** Loads a step's messages again, or every step's */
  const reload = useCallback(
    (stepId?: number) =>
      Promise.all(
        saved
          .filter((step) => stepId === undefined || step.id === stepId)
          .map((step) => queryClient.invalidateQueries({ queryKey: queries.stepTimeline(step.id!).queryKey }))
      ),
    [queryClient, saved]
  );

  return { messages, isLoading, isError, reload };
};
