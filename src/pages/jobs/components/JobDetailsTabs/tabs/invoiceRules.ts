import { EstimateLineItemResponseStatusEnum } from '../../../../../../workflow-api';
import type { EstimateLineItemResponse, JobResponse } from '../../../../../../workflow-api';

export type InvoiceBillTo = Pick<JobResponse, 'customerId' | 'clientId'>;

export interface InvoiceCheck {
  lineItems: Pick<EstimateLineItemResponse, 'status'>[];
  /** `YYYY-MM-DD` from the date input, or '' when not chosen. */
  dueDate: string;
  job: InvoiceBillTo;
  /** Today's local date as `YYYY-MM-DD`. */
  today: string;
}

export const isApproved = (item: Pick<EstimateLineItemResponse, 'status'>): boolean =>
  item.status === EstimateLineItemResponseStatusEnum.Approved;

/** The PDF bills the job's customer, or its client when there is no customer. */
export const hasBillTo = (job: InvoiceBillTo): boolean => Boolean(job.customerId || job.clientId);

export function localDateString(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Everything that stops an invoice from being generated; empty when it can be. */
export function invoiceBlockers({ lineItems, dueDate, job, today }: InvoiceCheck): string[] {
  const blockers: string[] = [];

  if (!hasBillTo(job)) {
    blockers.push('Add a customer or client to this job: the invoice needs someone to bill.');
  }

  const unapproved = lineItems.filter((item) => !isApproved(item)).length;
  if (lineItems.length === 0) {
    blockers.push('Select at least one approved line item.');
  } else if (unapproved > 0) {
    blockers.push(
      unapproved === 1
        ? '1 line item is not approved yet. Only approved items can be invoiced.'
        : `${unapproved} line items are not approved yet. Only approved items can be invoiced.`
    );
  }

  if (!dueDate) {
    blockers.push('Choose a due date.');
  } else if (dueDate < today) {
    blockers.push('The due date cannot be in the past.');
  }

  return blockers;
}
