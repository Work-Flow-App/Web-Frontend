import { FormFieldDtoTypeEnum } from '../../../../services/api';
import type { CustomerResponse, FormFieldValueDto, FormSubmissionResponse, JobResponse } from '../../../../services/api';
import { isAnswered, officeCanAnswer, questionOf } from './lights';

const plain = (text?: string) => (text ?? '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();

const CUSTOMER = ['customer', 'customer name', 'name of customer', 'customers name'];
const ADDRESS = ['address', 'job address', 'site address', 'customer address', 'property address', 'work address'];
const PHONE = ['phone', 'phone number', 'telephone', 'customer phone', 'customer phone number', 'customer telephone', 'customer mobile'];
const EMAIL = ['email', 'customer email', 'email address', 'customer email address'];
const JOB = ['job', 'job number', 'job no', 'job ref', 'job reference'];

const addressText = (address?: { houseNumber?: string; street?: string; city?: string; postalCode?: string }) =>
  [[address?.houseNumber, address?.street].filter(Boolean).join(' '), address?.city, address?.postalCode].map((part) => part?.trim()).filter(Boolean).join(', ');

/** Answers the app already knows from the job, for questions the office answers. Never replaces an answer. */
export const answersFromJob = (form: FormSubmissionResponse, job?: JobResponse, customer?: CustomerResponse): FormFieldValueDto[] => {
  if (!job) return [];
  const known: [string[], string | undefined][] = [
    [CUSTOMER, job.customerName || customer?.name],
    [ADDRESS, addressText(job.address) || addressText(customer?.address)],
    [PHONE, customer?.mobile || customer?.telephone],
    [EMAIL, customer?.email],
    [JOB, job.jobRef ? `Job ${job.jobRef}` : undefined],
  ];
  return (form.values ?? []).flatMap((value) => {
    const isText = value.fieldType === FormFieldDtoTypeEnum.Text || value.fieldType === FormFieldDtoTypeEnum.TextArea;
    if (!isText || isAnswered(value) || !officeCanAnswer(form, value)) return [];
    const asked = [plain(value.fieldName), plain(questionOf(value))];
    const answer = known.find(([names]) => asked.some((text) => names.includes(text)))?.[1];
    return answer ? [{ fieldId: value.fieldId, stringValue: answer }] : [];
  });
};
