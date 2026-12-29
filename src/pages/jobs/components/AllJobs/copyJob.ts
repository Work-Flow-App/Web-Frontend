import { jobService, type JobCreateRequest } from '../../../../services/api';

/** A new job with everything the old one had. The caller checks first that it has a workflow. */
export const copyJob = async (id: number) => {
  const { data: job } = await jobService.getJobById(id);
  if (!job.workflowId) throw new Error('This job has no workflow, so it can’t be copied. Create a new job and choose one.');
  const { street, city, state, postalCode, country, additionalInfo, latitude, longitude } = job.address ?? {};
  const request: JobCreateRequest = {
    templateId: job.templateId!,
    clientId: job.clientId,
    customerId: job.customerId,
    workflowId: job.workflowId,
    assignedWorkerIds: job.assignedWorkerIds,
    status: 'NEW',
    fieldValues: Object.fromEntries(Object.entries(job.fieldValues ?? {}).map(([key, answer]) => [key, answer && typeof answer === 'object' && 'value' in answer ? answer.value : answer])) as JobCreateRequest['fieldValues'],
    assetIds: job.assetIds,
    address: job.address ? { street, city, state, postalCode, country, additionalInfo, latitude, longitude } : undefined,
  };
  await jobService.createJob(request);
};
