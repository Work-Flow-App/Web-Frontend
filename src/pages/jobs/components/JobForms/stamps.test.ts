import { describe, expect, it, vi } from 'vitest';
import type { FormSubmissionResponse, FormTemplateRequest } from '../../../../services/api';
import { missingForms, sendable, summaryOf, teamFirst } from './stamps';

// The API module reads browser storage as it loads
vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const fields = [{ label: 'Safe?' }];
const templates: FormTemplateRequest[] = [
  { id: 1, name: 'Risk', archived: true, fields },
  { id: 5, name: 'Risk', parentTemplateId: 1, fields },
  { id: 2, name: 'Sign-off', fields },
  { id: 3, name: 'Empty', fields: [] },
];
const none = new Set<number>();
const form = (id: number, status: string, no = false): FormSubmissionResponse => ({ id, status, values: [{ fieldId: 1, fieldType: 'BOOLEAN', value: !no as never, roleTarget: 'WORKER' }] });

describe('job forms', () => {
  it('offers only current forms with questions', () => expect(sendable(templates).map((t) => t.id)).toEqual([5, 2]));

  it('counts an older version as the same form', () => {
    expect(missingForms(templates, [{ id: 9, templateId: 1 }], new Set([1, 2])).map((t) => t.id)).toEqual([2]);
  });

  it('misses nothing until someone chose what jobs need', () => expect(missingForms(templates, [], none)).toEqual([]));

  it('says the most important thing first', () => {
    const say = (forms: FormSubmissionResponse[], missing = 0, checked = none) => summaryOf(forms, missing, checked).title;
    expect(say([form(1, 'SUBMITTED', true), form(2, 'SENT')], 1)).toBe('1 form needs a look.');
    expect(say([form(1, 'SUBMITTED', true)], 2, new Set([1]))).toBe('2 forms still to send.');
    expect(say([form(1, 'SENT'), form(2, 'DRAFT')])).toBe('Waiting for 2 forms.');
    expect(say([form(1, 'SUBMITTED')])).toBe('All forms are in.');
    expect(say([])).toBe('No forms on this job yet.');
  });

  it('puts people on the job first and leaves out archived ones', () => {
    expect(teamFirst([{ id: 1 }, { id: 2, archived: true }, { id: 3 }], [3]).map((w) => w.id)).toEqual([3, 1]);
  });
});
