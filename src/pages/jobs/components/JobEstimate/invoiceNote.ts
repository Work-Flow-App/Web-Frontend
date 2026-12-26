/** What an invoice says at the bottom, and who it goes to. No React in here, so it can be tested on its own. */
import type { ClientResponse, CompanyProfileResponse, CustomerResponse, JobResponse } from '../../../../services/api';
import { hasBillTo } from '../JobDetailsTabs/tabs/invoiceRules';

export const SENTENCES = [
  { id: 'thanks', text: 'Thank you for your business.' },
  { id: 'reference', text: 'Please use the invoice number as the payment reference.' },
  { id: 'questions', text: 'Any questions? Just reply to the email this came with.' },
] as const;

/** The server keeps no more than this */
export const NOTE_LENGTH = 500;

export interface NoteChoice {
  ticked: string[];
  own: string;
}

/** One paragraph, because that is how the PDF prints it */
export const noteOf = ({ ticked, own }: NoteChoice): string =>
  [...SENTENCES.filter(({ id }) => ticked.includes(id)).map(({ text }) => text), own.replace(/\s+/g, ' ').trim()].filter(Boolean).join(' ');

/** A saved note back into ticks and own words */
export const choiceFrom = (note: string): NoteChoice => {
  let own = note;
  const ticked = SENTENCES.filter(({ text }) => note.includes(text)).map(({ id, text }) => {
    own = own.replace(text, ' ');
    return id as string;
  });
  return { ticked, own: own.replace(/\s+/g, ' ').trim() };
};

const keyFor = (companyId?: number) => `workflow:invoice-sentences:${companyId ?? 0}`;

/** The sentences ticked last time on this device. Own words are not kept, as they are often about one customer. */
export const lastTicked = (companyId?: number): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyFor(companyId)) ?? 'null');
    if (Array.isArray(saved)) return saved.filter((id) => SENTENCES.some((sentence) => sentence.id === id));
  } catch {
    // No storage, or something else in it
  }
  return [SENTENCES[0].id];
};

export const rememberTicked = (ticked: string[], companyId?: number) => {
  try {
    localStorage.setItem(keyFor(companyId), JSON.stringify(ticked));
  } catch {
    // Without storage the first sentence is ticked next time
  }
};

const present = (lines: (string | undefined)[]) => lines.map((text) => text?.trim() ?? '').filter(Boolean);

/** The name and address on the PDF: the customer, or else the client */
export const billToOf = (job: JobResponse, customer: CustomerResponse | null, client: ClientResponse | null): { name: string; lines: string[] } => {
  if (job.customerId) {
    const address = customer?.address;
    const street = address?.houseNumber && address.street ? `${address.houseNumber} ${address.street}` : address?.street;
    return { name: customer?.name || job.customerName || '', lines: present([street, address?.city, address?.county, address?.postalCode, address?.country]) };
  }
  return { name: client?.name || job.clientName || '', lines: present((client?.address ?? '').split(/\r?\n/)) };
};

export const companyLines = (company?: CompanyProfileResponse): string[] => {
  const address = company?.address;
  return present([address?.addressLine1, address?.addressLine2, address?.addressLine3, address?.town, address?.postcode, address?.country]);
};

export const bankLines = (company?: CompanyProfileResponse): [string, string][] => {
  const bank = company?.bankDetails;
  const lines: [string, string | undefined][] = [
    ['Bank', bank?.bankName],
    ['Account Name', bank?.accountName],
    ['Account No', bank?.accountNo],
    ['Sort Code', bank?.sortCode],
  ];
  return lines.some(([, value]) => value?.trim()) ? lines.map(([name, value]) => [name, value?.trim() ?? '']) : [];
};

interface InvoiceForm {
  job: JobResponse;
  items: number;
  due: string;
  today: string;
  note: string;
}

/** What still stops the invoice, or '' when it can be made */
export const invoiceProblem = ({ job, items, due, today, note }: InvoiceForm): string => {
  if (!items) return 'Tick at least one item.';
  if (!hasBillTo(job)) return 'Add a customer or client to this job first. The invoice needs someone to bill.';
  if (!due) return 'Choose when it is due.';
  if (due < today) return "The date can't be in the past.";
  if (note.length > NOTE_LENGTH) return `The note is ${note.length - NOTE_LENGTH} letters too long. Untick a sentence or use fewer words.`;
  return '';
};
