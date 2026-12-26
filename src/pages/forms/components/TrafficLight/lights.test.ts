import { describe, expect, it, vi } from 'vitest';
import type { FormFieldValueResponse, FormSubmissionResponse } from '../../../../services/api';
import { checkedByField, lightOf, officeCanAnswer, officeQuestionsLeft, otherAnswers, problemsOf, progressOf, searchForms, sentenceOf, sortIntoLights, stepsOf } from './lights';

// The API module reads browser storage as it loads
vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const q = (fieldLabel: string, fieldType: string, value?: unknown, more: Partial<FormFieldValueResponse> = {}): FormFieldValueResponse =>
  ({ fieldLabel, fieldType, value, roleTarget: 'WORKER', ...more }) as FormFieldValueResponse;
const form = (id: number, status: string, values: FormFieldValueResponse[] = [], more: Partial<FormSubmissionResponse> = {}): FormSubmissionResponse => ({
  id,
  status,
  title: 'Risk assessment',
  values,
  ...more,
});
const none = new Set<number>();
const unsafe = [q('Is it safe to start?', 'BOOLEAN', false), q('Notes', 'TEXT', 'Loose cable'), q('Power off?', 'BOOLEAN', true)];

describe('form lights', () => {
  it('is red only for a finished form with a No', () => {
    expect(lightOf(form(1, 'SUBMITTED', unsafe), none)).toBe('look');
    expect(lightOf(form(1, 'IN_PROGRESS', unsafe), none)).toBe('wait');
    expect(lightOf(form(1, 'SUBMITTED', [q('Power off?', 'BOOLEAN', true)]), none)).toBe('done');
  });

  it('does not count a blank answer or an empty tick box as a No', () => {
    expect(problemsOf(form(1, 'SUBMITTED', [q('Safe?', 'BOOLEAN', null), q('Ladder', 'CHECKBOX', false)]))).toEqual([]);
  });

  it('turns green once checked, in the form or in this browser', () => {
    const checked = q('Checked by', 'TEXT', 'Ifta', { roleTarget: 'COMPANY' });
    expect(lightOf(form(1, 'SUBMITTED', [...unsafe, checked]), none)).toBe('done');
    expect(lightOf(form(1, 'SUBMITTED', [...unsafe, { ...checked, value: '' }]), none)).toBe('look');
    expect(lightOf(form(1, 'SUBMITTED', unsafe), new Set([1]))).toBe('done');
  });

  it("does not use a worker's own Checked by question", () => {
    expect(checkedByField(form(1, 'SUBMITTED', [q('Checked by', 'TEXT')]))).toBeUndefined();
  });

  it('puts the newest first', () => {
    const lights = sortIntoLights([form(1, 'SENT'), form(3, 'DRAFT'), form(2, 'SUBMITTED')], none);
    expect(lights.wait.map((f) => f.id)).toEqual([3, 1]);
    expect(lights.done.map((f) => f.id)).toEqual([2]);
  });

  it('counts answers without section headings', () => {
    const values = [q('Site', 'SECTION'), q('Photo', 'FILE', null, { fileUrl: 'x' }), q('Rooms', 'MULTI_SELECT', '[]'), q('Name', 'TEXT', 'A')];
    expect(progressOf(form(1, 'SENT', values))).toEqual({ answered: 2, total: 3 });
  });

  it('shows what was written before the other answers', () => {
    expect(otherAnswers(form(1, 'SUBMITTED', [unsafe[0], unsafe[2], unsafe[1]]))).toEqual([
      { question: 'Notes', answer: 'Loose cable' },
      { question: 'Power off?', answer: 'Yes' },
    ]);
  });

  it('finds office questions still to answer', () => {
    const office = { roleTarget: 'COMPANY', required: true } as const;
    expect(officeQuestionsLeft(form(1, 'DRAFT', [q('Where?', 'TEXT', '', office), q('Who?', 'TEXT', 'Me', office), q('When?', 'DATE')]))).toBe(1);
  });

  it('searches by person, form and job', () => {
    const forms = [form(1, 'SENT', [], { workerName: 'Andrew Cole', jobRef: 36 }), form(2, 'SENT', [], { workerName: 'Robert Hill' })];
    expect(searchForms(forms, 'andrew #36').map((f) => f.id)).toEqual([1]);
    expect(searchForms(forms, 'risk').length).toBe(2);
    expect(searchForms(forms, 'job 41')).toEqual([]);
  });
});

describe('one form', () => {
  const by = { workerId: 2, workerName: 'Andrew Cole' };
  const office = { roleTarget: 'COMPANY', required: true } as const;

  it.each([
    [form(1, 'DRAFT'), 'Who should fill this in?'],
    [form(1, 'DRAFT', [], by), 'Ready to send to Andrew.'],
    [form(1, 'DRAFT', [q('Where?', 'TEXT', '', office)], by), 'Answer your question first.'],
    [form(1, 'SENT', [], by), 'Andrew has not started yet.'],
    [form(1, 'IN_PROGRESS', [], by), 'Andrew is filling this in.'],
    [form(1, 'SUBMITTED', [], by), 'Andrew finished this form.'],
    [form(1, 'SUBMITTED', unsafe, by), 'Andrew answered no.'],
  ])('says what happened', (one, sentence) => expect(sentenceOf(one, none)).toBe(sentence));

  it('has a Checked step only when something needs checking', () => {
    expect(stepsOf(form(1, 'SUBMITTED'), none)).toEqual({ names: ['Sent', 'Filling in', 'Back'], reached: 3 });
    expect(stepsOf(form(1, 'SUBMITTED', unsafe), none)).toEqual({ names: ['Sent', 'Filling in', 'Back', 'Checked'], reached: 3 });
    expect(stepsOf(form(1, 'SUBMITTED', unsafe), new Set([1])).reached).toBe(4);
    expect(stepsOf(form(1, 'DRAFT'), none).reached).toBe(0);
  });

  it("lets the office answer its own questions, but not change a worker's answer once it is back", () => {
    const back = form(1, 'SUBMITTED');
    const either = { fieldId: 3, roleTarget: 'BOTH' } as const;
    expect(officeCanAnswer(back, q('Checked by', 'TEXT', 'Ifta', { fieldId: 1, roleTarget: 'COMPANY' }))).toBe(true);
    expect(officeCanAnswer(back, q('Safe?', 'BOOLEAN', true, { fieldId: 2 }))).toBe(false);
    expect(officeCanAnswer(back, q('Note', 'TEXT', 'Hi', either))).toBe(false);
    expect(officeCanAnswer(back, q('Note', 'TEXT', '', either))).toBe(true);
    expect(officeCanAnswer(form(1, 'SENT'), q('Note', 'TEXT', 'Hi', either))).toBe(true);
  });
});
