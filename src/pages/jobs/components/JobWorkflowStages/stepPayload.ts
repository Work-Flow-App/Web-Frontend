import type { JobWorkflowStepCreateRequest } from '../../../../../workflow-api';

/**
 * The generated client types the API's `Set<Long>` fields as a JS `Set`, but
 * `JSON.stringify(new Set([1]))` is `{}`, which the API rejects as malformed JSON.
 * Send the IDs as a JSON array, typed to fit the generated request.
 */
export function toWorkerIdSet(ids: number[]): Set<number> {
  return [...new Set(ids)] as unknown as Set<number>;
}

export interface AddStepFormValues {
  name: string;
  description: string;
  expectedDays: number | string;
  expectedHours: number | string;
  maxDays: number | string;
  maxHours: number | string;
  workerIds: number[];
}

const toMinutes = (days: number | string, hours: number | string): number =>
  (Number(days) || 0) * 24 * 60 + (Number(hours) || 0) * 60;

export function buildAddStepPayload(
  form: AddStepFormValues,
  orderIndex: number
): JobWorkflowStepCreateRequest {
  const expectedMinutes = toMinutes(form.expectedDays, form.expectedHours);
  const maxMinutes = toMinutes(form.maxDays, form.maxHours);

  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    orderIndex,
    assignedWorkerIds: form.workerIds.length > 0 ? toWorkerIdSet(form.workerIds) : undefined,
    expectedDurationMinutes: expectedMinutes > 0 ? expectedMinutes : undefined,
    maximumDurationMinutes: maxMinutes > 0 ? maxMinutes : undefined,
  };
}
