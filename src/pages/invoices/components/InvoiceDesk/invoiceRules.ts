/** What the page of all invoices says about each one. No React in here, so every rule can be tested on its own. */
import dayjs from 'dayjs';
import type { InvoiceResponse, JobResponse } from '../../../../services/api';

export interface Bill {
  id: number;
  number: string;
  /** Who it is made out to, the same as on the PDF: the customer, or else the client */
  customer: string;
  /** Undefined until the jobs are here, or when the job can't be found */
  job?: { id: number; no: string; work: string; client: string };
  /** 2026-12 */
  month: string;
  made: string;
  due?: string;
  reference: string;
  lines: { key: number; name: string; quantity: number; price: number; net: number }[];
  net: number;
  vat: number;
  total: number;
  link?: string;
}

export const billsOf = (invoices: InvoiceResponse[], jobs: JobResponse[]): Bill[] => {
  const byEstimate = new Map(jobs.flatMap((job) => (job.estimateId == null ? [] : [[job.estimateId, job] as const])));
  return invoices
    .map((invoice): Bill => {
      const job = byEstimate.get(invoice.estimateId ?? -1);
      const made = dayjs(invoice.createdAt);
      return {
        id: invoice.id ?? 0,
        number: invoice.invoiceNumber ?? '',
        customer: job?.customerName || job?.clientName || '',
        job: job && { id: job.id ?? 0, no: String(job.jobRef ?? job.id ?? ''), work: job.templateName ?? '', client: job.clientName ?? '' },
        month: made.isValid() ? made.format('YYYY-MM') : '',
        made: invoice.createdAt ?? '',
        due: invoice.dueDate || undefined,
        reference: invoice.reference?.trim() ?? '',
        lines: (invoice.lineItems ?? []).map((item, index) => ({
          key: item.id ?? -index - 1,
          name: item.productDescription || item.productCode || 'No name',
          quantity: item.quantity ?? 1,
          price: item.unitPrice ?? 0,
          net: item.netAmount ?? 0,
        })),
        net: invoice.totalNet ?? 0,
        vat: invoice.totalVat ?? 0,
        total: invoice.grandTotal ?? 0,
        link: invoice.presignedUrl,
      };
    })
    .sort((a, b) => b.made.localeCompare(a.made) || b.id - a.id);
};

/** "26 Dec", or with the year when it isn't this one */
export const shortDay = (day: string, now: number) => {
  const date = dayjs(day);
  return date.isValid() ? date.format(date.year() === dayjs(now).year() ? 'D MMM' : 'D MMM YYYY') : '';
};

const daysUntil = (day: string, now: number) => dayjs(day).startOf('day').diff(dayjs(now).startOf('day'), 'day');
const SOON = 7;
/** WorkFloow doesn't know what has been paid, so a date that has passed is only a date. */
export const dueOf = ({ due }: Bill, now: number): { text: string; soon: boolean } => {
  if (!due) return { text: 'No due date', soon: false };
  const days = daysUntil(due, now);
  if (days === 0) return { text: 'Due today', soon: true };
  if (days > 0 && days <= SOON) return { text: days === 1 ? 'Due tomorrow' : `Due in ${days} days`, soon: true };
  return { text: `Due ${shortDay(due, now)}`, soon: false };
};

// ── Finding ──────────────────────────────────────────────────────────────────

export type Due = 'soon' | 'passed';
export interface View {
  search: string;
  month?: string;
  due?: Due;
}

export const isDue = (bill: Bill, due: Due, now: number) => {
  if (!bill.due) return false;
  const days = daysUntil(bill.due, now);
  return due === 'soon' ? days >= 0 && days <= SOON : days < 0;
};
export const isFound = ({ number, customer, job, reference, lines }: Bill, typed: string) => {
  const wanted = typed.trim().toLowerCase();
  if (!wanted) return true;
  const texts = [number, customer, reference, ...(job ? [job.no, `job ${job.no}`, job.work, job.client] : []), ...lines.map(({ name }) => name)];
  return texts.some((text) => text.toLowerCase().includes(wanted));
};
export const sumOf = (bills: Bill[]) => bills.reduce((sum, { total }) => sum + total, 0);

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
export const viewFrom = (params: URLSearchParams): View => {
  const month = params.get('month') ?? '';
  const due = params.get('due');
  return { search: params.get('search') ?? '', ...(MONTH.test(month) && { month }), ...((due === 'soon' || due === 'passed') && { due }) };
};
export const paramsFrom = ({ search, month, due }: View) => {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search);
  if (month) params.set('month', month);
  if (due) params.set('due', due);
  return params;
};

// ── The line of months ───────────────────────────────────────────────────────

export interface Month {
  key: string;
  name: string;
  /** For a small screen, and for other years */
  short: string;
  total: number;
  count: number;
}
const AT_LEAST = 6;
/** Every month from the first invoice until now, and never fewer than six */
export const monthsOf = (bills: Bill[], now: number): Month[] => {
  const today = dayjs(now).startOf('month');
  const totals = new Map<string, { total: number; count: number }>();
  let first = today.subtract(AT_LEAST - 1, 'month').format('YYYY-MM');
  for (const { month, total } of bills) {
    if (!month) continue;
    if (month < first) first = month;
    const so = totals.get(month) ?? { total: 0, count: 0 };
    totals.set(month, { total: so.total + total, count: so.count + 1 });
  }
  const count = today.diff(dayjs(`${first}-01`), 'month') + 1;
  return Array.from({ length: count }, (_, i) => {
    const date = today.subtract(count - 1 - i, 'month');
    const key = date.format('YYYY-MM');
    const old = date.year() !== today.year();
    return { key, name: date.format(old ? 'MMMM YYYY' : 'MMMM'), short: date.format(old ? 'MMM YYYY' : 'MMMM'), ...(totals.get(key) ?? { total: 0, count: 0 }) };
  });
};
