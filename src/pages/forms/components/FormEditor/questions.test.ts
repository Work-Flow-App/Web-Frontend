import { describe, expect, it, vi } from 'vitest';
import type { FormTemplateRequest } from '../../../../services/api';
import { fingerprint, hasCheckedBy, newQuestion, problemIn, toFields, toQuestions, versionsOf } from './questions';
import { READY_FORMS } from './readyForms';

// The API module reads browser storage as it loads
vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const template: FormTemplateRequest = {
  id: 1,
  name: 'Van check',
  fields: [
    { name: 'rooms', label: 'Which rooms?', type: 'DROPDOWN', roleTarget: 'WORKER', required: true, options: 'Kitchen, Lounge', orderIndex: 1 },
    { name: 'site', label: 'Site', type: 'SECTION', roleTarget: 'BOTH', required: false, orderIndex: 0 },
  ],
};

describe('editing questions', () => {
  it('opens in order and saves back the same', () => {
    const fields = toFields(toQuestions(template));
    expect(fields.map((f) => f.label)).toEqual(['Site', 'Which rooms?']);
    expect(fields[1]).toMatchObject({ name: 'rooms', type: 'DROPDOWN', required: true, options: 'Kitchen, Lounge', orderIndex: 1 });
  });

  it('knows when nothing changed', () => {
    expect(fingerprint('Van check ', '', toQuestions(template))).toBe(fingerprint('Van check', '', toQuestions(template)));
  });

  it('keeps the name when the wording changes, and names questions in any language', () => {
    expect(toFields([newQuestion({ name: 'customer_name', text: 'Who is it for?' })])[0].name).toBe('customer_name');
    expect(toFields([newQuestion({ text: 'Is it safe?' }), newQuestion({ text: 'নিরাপদ?' })]).map((f) => f.name)).toEqual(['is_it_safe', 'question_2']);
  });

  it('says what is wrong', () => {
    const pick = (choices: string[]) => problemIn(newQuestion({ text: 'Which?', kind: 'DROPDOWN', choices }));
    expect(problemIn(newQuestion())).toMatch('Write the question');
    expect(pick(['One', ' '])).toMatch('at least two');
    expect(pick(['One, two', 'Three'])).toMatch('commas');
    expect(pick(['One', 'one'])).toMatch('the same');
    expect(pick(['One', 'Two'])).toBeNull();
  });

  it('lists every version, newest first', () => {
    const all = [{ id: 1, version: 1, archived: true }, { id: 5, version: 3, parentTemplateId: 1 }, { id: 3, version: 2, parentTemplateId: 1, archived: true }, { id: 9, version: 1 }];
    expect(versionsOf(all, all[1]).map((t) => t.id)).toEqual([5, 3, 1]);
  });
});

describe('ready-made forms', () => {
  it.each(READY_FORMS.map((form) => [form.name, form] as const))('%s can be saved as it is', (_, form) => {
    const questions = form.questions();
    expect(questions.map(problemIn).filter(Boolean)).toEqual([]);
    const names = toFields(questions).map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    expect(toFields(questions).every((f) => (f.label ?? '').length <= 150 && (f.name ?? '').length <= 150)).toBe(true);
    // Nothing the office must answer first, so they send in one tap
    expect(questions.some((q) => q.needed && q.who === 'COMPANY')).toBe(false);
    if (questions.some((q) => q.kind === 'BOOLEAN')) expect(hasCheckedBy(questions)).toBe(true);
  });
});
