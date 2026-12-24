import { JobWorkflowsApi, Configuration } from '../../../workflow-api';
import type {
  JobWorkflowResponse,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
  JobWorkflowStepCreateRequest,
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

  async addStep(jobWorkflowId: number, data: JobWorkflowStepCreateRequest) {
    return await getJobWorkflowApi().jobWorkflowAddStep(jobWorkflowId, data);
  },

  async updateStep(jobWorkflowId: number, stepId: number, data: JobWorkflowStepUpdateRequest) {
    return await getJobWorkflowApi().jobWorkflowUpdateStep(jobWorkflowId, stepId, data);
  },

  async assignWorkerToAllSteps(jobWorkflowId: number, workerId: number) {
    return await getJobWorkflowApi().jobWorkflowAssignWorkerToAllSteps(jobWorkflowId, workerId);
  }
};

export default jobWorkflowService;

