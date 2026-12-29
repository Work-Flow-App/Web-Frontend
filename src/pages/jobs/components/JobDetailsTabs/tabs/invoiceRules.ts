import { EstimateLineItemResponseStatusEnum } from '../../../../../../workflow-api';
import type { EstimateLineItemResponse, JobResponse } from '../../../../../../workflow-api';

type InvoiceBillTo = Pick<JobResponse, 'customerId' | 'clientId'>;

export const isApproved = (item: Pick<EstimateLineItemResponse, 'status'>): boolean =>
  item.status === EstimateLineItemResponseStatusEnum.Approved;

/** The PDF bills the job's customer, or its client when there is no customer. */
export const hasBillTo = (job: InvoiceBillTo): boolean => Boolean(job.customerId || job.clientId);

export function localDateString(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
