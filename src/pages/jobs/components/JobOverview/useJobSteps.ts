import { useCallback, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  JobResponse,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
  WorkerResponse,
} from '../../../../services/api';
import type { JobWorkflowStepCreateRequest } from '../../../../../workflow-api';
import { jobService, jobWorkflowService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { orderChanges, sortSteps } from './jobRules';
import { stepsToSend, type TeamChange } from './teamRules';
import { plural } from '../../../../utils/words';

export interface JobSteps {
  steps: JobWorkflowStepResponse[];
  /** False when the job has no workflow, so steps can't be added either */
  hasWorkflow: boolean;
  isLoading: boolean;
  isError: boolean;
  reload: () => void;
  workers: WorkerResponse[];
  workerOf: (id: number) => WorkerResponse | undefined;
  /** The step being saved, so its buttons can wait */
  savingId: number | null;
  /** Saves a change to a step. Resolves false (after telling the user) when it failed. */
  saveStep: (stepId: number, change: JobWorkflowStepUpdateRequest, done: string) => Promise<boolean>;
  /** Gives a job without steps a workflow. The job comes back changed; null when it failed. */
  startWorkflow: (workflowId: number, steps: number) => Promise<JobResponse | null>;
  /** Rejects when it failed, so the form can stay open with what was typed. */
  addStep: (data: JobWorkflowStepCreateRequest) => Promise<void>;
  saveOrder: (steps: JobWorkflowStepResponse[]) => Promise<void>;
  /** Puts people on steps and takes them off, all in one go. Resolves with what went wrong, or '' when it's saved. */
  saveTeam: (changes: TeamChange[]) => Promise<string>;
}

/** A job's steps and the changes an admin can make to them. */
export function useJobSteps(job: JobResponse, onChange?: () => void): JobSteps {
  const jobId = job.id ?? 0;
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const workflowQuery = useQuery({ ...queries.jobWorkflow(jobId), enabled: jobId > 0 });
  const workersQuery = useQuery(queries.workers());
  const [savingId, setSavingId] = useState<number | null>(null);

  const workflow = workflowQuery.data ?? null;
  const steps = useMemo(() => sortSteps(workflow?.steps), [workflow]);
  const workers = useMemo(() => workersQuery.data ?? [], [workersQuery.data]);
  const workersById = useMemo(() => new Map(workers.map((worker) => [worker.id, worker])), [workers]);
  const workerOf = useCallback((id: number) => workersById.get(id), [workersById]);

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queries.jobWorkflow(jobId).queryKey });
    onChange?.();
  }, [queryClient, jobId, onChange]);

  const saveStep: JobSteps['saveStep'] = async (stepId, change, done) => {
    if (!workflow?.id || savingId !== null) return false;
    setSavingId(stepId);
    try {
      await jobWorkflowService.updateStep(workflow.id, stepId, change);
      await refresh();
      showSuccess(done);
      return true;
    } catch (error) {
      showError(extractErrorMessage(error, "That didn't save. Try again."));
      return false;
    } finally {
      setSavingId(null);
    }
  };

  const startWorkflow: JobSteps['startWorkflow'] = async (workflowId, count) => {
    try {
      let changed = job;
      if (job.workflowId) await jobWorkflowService.startWorkflow(jobId, workflowId);
      // Only the workflow: an update (PUT) would empty the job's own answers
      else changed = (await jobService.patchJob(jobId, { workflowId })).data;
      await refresh();
      showSuccess(count ? `${plural(count, 'step')} added` : 'Workflow chosen');
      return changed;
    } catch (error) {
      showError(extractErrorMessage(error, "The steps weren't added. Try again."));
      // Someone else may have chosen one meanwhile
      await refresh();
      return null;
    }
  };

  const addStep: JobSteps['addStep'] = async (data) => {
    if (!workflow?.id) return;
    try {
      await jobWorkflowService.addStep(workflow.id, data);
      await refresh();
      showSuccess('Step added');
    } catch (error) {
      showError(extractErrorMessage(error, "The step wasn't added. Try again."));
      throw error;
    }
  };

  const saveOrder: JobSteps['saveOrder'] = async (ordered) => {
    if (!workflow?.id) return;
    try {
      // One at a time: the backend sometimes fails when several steps move at once
      for (const { id, orderIndex } of orderChanges(ordered)) {
        await jobWorkflowService.updateStep(workflow.id, id, { orderIndex });
      }
      showSuccess('New order saved');
    } catch (error) {
      showError(extractErrorMessage(error, "The new order wasn't saved. Try again."));
    } finally {
      await refresh();
    }
  };

  const saveTeam: JobSteps['saveTeam'] = async (changes) => {
    const failed = "The team wasn't saved. Try again.";
    if (!workflow?.id) return failed;
    try {
      // Read again first: a step a colleague just added would be removed if it were missing
      const { data: latest } = await jobWorkflowService.getJobWorkflowByJobId(jobId);
      await jobWorkflowService.updateWorkflow(workflow.id, { steps: stepsToSend(latest.steps ?? [], changes) });
    } catch (error) {
      return extractErrorMessage(error, failed);
    }
    showSuccess('Team saved');
    await refresh();
    return '';
  };

  return {
    steps,
    hasWorkflow: Boolean(workflow?.id),
    isLoading: workflowQuery.isLoading,
    isError: workflowQuery.isError,
    reload: () => void workflowQuery.refetch(),
    workers,
    workerOf,
    savingId,
    saveStep,
    startWorkflow,
    addStep,
    saveOrder,
    saveTeam,
  };
}
