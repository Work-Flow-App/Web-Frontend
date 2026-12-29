import { describe, expect, it, vi } from 'vitest';
import type { FormFieldValueResponse, FormSubmissionResponse } from '../../../../services/api';
import { answersFromJob } from './autofill';

// The API module reads browser storage as it loads
vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const ask = (fieldId: number, fieldLabel: string, more: Partial<FormFieldValueResponse> = {}): FormFieldValueResponse => ({ fieldId, fieldLabel, fieldType: 'TEXT', roleTarget: 'COMPANY', ...more });
const form = (...values: FormFieldValueResponse[]): FormSubmissionResponse => ({ id: 1, status: 'DRAFT', values });
const job = { jobRef: 36, customerName: 'Priya Shah', address: { street: '14 Mill Lane', city: 'Leeds', postalCode: 'LS1 1AA' } };
const customer = { telephone: '0113 496 0000', mobile: '07700 900123' };

describe('answersFromJob', () => {
  it('fills in what the job knows', () => {
    const answers = answersFromJob(form(ask(1, 'Customer name'), ask(2, 'Job address'), ask(3, 'Phone number:'), ask(4, 'Job number')), job, customer);
    expect(answers.map((a) => a.stringValue)).toEqual(['Priya Shah', '14 Mill Lane, Leeds, LS1 1AA', '07700 900123', 'Job 36']);
  });

  it('knows a question by its own name after it was reworded', () => {
    expect(answersFromJob(form(ask(1, 'Who is it for?', { fieldName: 'customer_name' })), job)).toEqual([{ fieldId: 1, stringValue: 'Priya Shah' }]);
  });

  it("leaves the worker's questions, given answers and other questions alone", () => {
    expect(answersFromJob(form(ask(1, 'Customer name', { roleTarget: 'WORKER' }), ask(2, 'Address', { value: 'Here' as never }), ask(3, 'Is the customer name right?')), job, customer)).toEqual([]);
  });

  it('does nothing without a job or when a detail is missing', () => {
    expect(answersFromJob(form(ask(1, 'Customer name')))).toEqual([]);
    expect(answersFromJob(form(ask(1, 'Phone')), job)).toEqual([]);
  });
});
