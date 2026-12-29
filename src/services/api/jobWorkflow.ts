import { JobWorkflowsApi, Configuration } from '../../../workflow-api';
import type {
  JobWorkflowResponse,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
  JobWorkflowStepCreateRequest,
  JobWorkflowUpdateRequest,
} from '../../../workflow-api';
import { env } from '../../config/env';
import { axiosInstance } from './axiosConfig';

export type {
  JobWorkflowResponse,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
  JobWorkflowStepCreateRequest,
};

function getJobWorkflowApi(): JobWorkflowsApi {
  const config = new Configuration({ basePath: env.apiBaseUrl });
  return new JobWorkflowsApi(config, env.apiBaseUrl, axiosInstance);
}

export const jobWorkflowService = {
  async getAllJobWorkflows() {
    return await getJobWorkflowApi().jobWorkflowGetAllJobWorkflows();
  },

  async getJobWorkflowByJobId(jobId: number) {
    return await getJobWorkflowApi().jobWorkflowGetJobWorkflow(jobId);
  },

  /**
   * Makes the steps of a job's own workflow. It doesn't tell the job which workflow it uses,
   * so a job that has none yet gets one with jobService.patchJob, which makes the steps too.
   */
  async startWorkflow(jobId: number, workflowId: number) {
    return await getJobWorkflowApi().jobWorkflowStartWorkflow(jobId, workflowId);
  },

  async addStep(jobWorkflowId: number, data: JobWorkflowStepCreateRequest) {
    return await getJobWorkflowApi().jobWorkflowAddStep(jobWorkflowId, data);
  },

  async updateStep(jobWorkflowId: number, stepId: number, data: JobWorkflowStepUpdateRequest) {
    return await getJobWorkflowApi().jobWorkflowUpdateStep(jobWorkflowId, stepId, data);
  },

  /** Changes several steps at once. Steps missing from `steps` are removed from the job, so send them all. */
  async updateWorkflow(jobWorkflowId: number, data: JobWorkflowUpdateRequest) {
    return await getJobWorkflowApi().jobWorkflowUpdateJobWorkflow(jobWorkflowId, data);
  },

  async assignWorkerToAllSteps(jobWorkflowId: number, workerId: number) {
    return await getJobWorkflowApi().jobWorkflowAssignWorkerToAllSteps(jobWorkflowId, workerId);
  }
};

export default jobWorkflowService;

