import { useRef, useState } from 'react';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { workflowService } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { httpStatusOf } from '../../../../utils/httpStatus';
import { freeName } from '../../../assets/components/Equipment/holdings';
import { stepsFrom, toRequest } from '../WorkflowBuilder/steps';
import type { Workflow } from './library';

const TRY_AGAIN = "That didn't save. Try again.";
const CONFLICT = 409;

/** Everything that can be done with a whole workflow. Each write refreshes the cached lists by itself. */
export const useWorkflowActions = () => {
  const { showSuccess, showError } = useSnackbar();
  const [busy, setBusy] = useState(false);
  // State is a render behind, so a double click would get past it
  const running = useRef(false);

  const run = async <T,>(work: () => Promise<T>, done: string, failed: (error: unknown) => string = (error) => extractErrorMessage(error, TRY_AGAIN)) => {
    if (running.current) return undefined;
    running.current = true;
    setBusy(true);
    try {
      const result = await work();
      if (done) showSuccess(done);
      return result;
    } catch (error) {
      showError(failed(error));
      return undefined;
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  /** The new workflow's id */
  const create = (name: string, note: string) => run(async () => (await workflowService.createWorkflow({ name, description: note })).data.id, '');

  const rename = ({ id }: Workflow, name: string, note: string) =>
    run(async () => {
      await workflowService.updateWorkflow(id, { name, description: note });
      return true;
    }, 'Saved');

  const copy = ({ id, name, note }: Workflow, taken: string[]) => {
    const copyName = freeName(name, taken);
    return run(async () => {
      // Read again, in case someone else changed the steps
      const steps = stepsFrom((await workflowService.getWorkflowWithSteps(id)).data.steps).map((step) => ({ ...step, id: undefined }));
      const copyId = (await workflowService.createWorkflow({ name: copyName, description: note })).data.id!;
      try {
        await workflowService.bulkUpdateWorkflow(copyId, { name: copyName, steps: toRequest(steps) });
      } catch (error) {
        // Half a copy helps nobody
        await workflowService.deleteWorkflow(copyId).catch(() => undefined);
        throw error;
      }
      return copyId;
    }, `${copyName} is ready`);
  };

  const putAway = ({ id, name }: Workflow) =>
    run(async () => {
      await workflowService.archiveWorkflow(id);
      return true;
    }, `${name} is put away`);

  const remove = ({ id, name }: Workflow) =>
    run(
      async () => {
        await workflowService.deleteWorkflow(id);
        return true;
      },
      `${name} is deleted`,
      (error) => (httpStatusOf(error) === CONFLICT ? "Jobs still use this workflow, so it can't be deleted. You can put it away instead." : extractErrorMessage(error, "It wasn't deleted. Try again."))
    );

  return { busy, create, rename, copy, putAway, remove };
};
