import { WorkflowsApi, Configuration } from '../../../workflow-api';
import type {
  WorkflowResponse,
  WorkflowCreateRequest,
  WorkflowStepResponse,
  WorkflowWithStepsResponse,
  WorkflowBulkUpdateRequest,
} from '../../../workflow-api';
import { env } from '../../config/env';
import { axiosInstance } from './axiosConfig';

export type {
  WorkflowResponse,
  WorkflowStepResponse,
  WorkflowWithStepsResponse,
  WorkflowBulkUpdateRequest,
};

function getWorkflowApi(): WorkflowsApi {
  const config = new Configuration({ basePath: env.apiBaseUrl });
  return new WorkflowsApi(config, env.apiBaseUrl, axiosInstance);
}

export const workflowService = {
  async getAllWorkflows() {
    return await getWorkflowApi().workflowGetAll();
  },

  async getWorkflowWithSteps(workflowId: number) {
    return await getWorkflowApi().workflowGetWorkflowWithSteps(workflowId);
  },

  async createWorkflow(data: WorkflowCreateRequest) {
    return await getWorkflowApi().workflowCreate(data);
  },

  async updateWorkflow(id: number, data: WorkflowCreateRequest) {
    return await getWorkflowApi().workflowUpdate(id, data);
  },

  async bulkUpdateWorkflow(workflowId: number, data: WorkflowBulkUpdateRequest) {
    return await getWorkflowApi().workflowBulkUpdate(workflowId, data);
  },

  async archiveWorkflow(id: number) {
    return await getWorkflowApi().workflowArchive(id);
  },

  async deleteWorkflow(id: number) {
    return await getWorkflowApi().workflowDelete(id);
  },

  async getAllSteps() {
    return await getWorkflowApi().workflowGetAllSteps();
  }
};

export default workflowService;
