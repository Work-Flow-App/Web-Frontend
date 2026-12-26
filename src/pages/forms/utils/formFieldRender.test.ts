import { describe, expect, it, vi } from 'vitest';
import type { FormFieldValueResponse } from '../../../services/api';
import { changedAnswers, untouchedTicks } from './changedAnswers';
import { buildFieldDefaultValues, buildFieldValueDtos, getMissingRequiredFieldLabels } from './formFieldRender';

// The API module reads browser storage as it loads
vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const field = (fieldType: string, more: Partial<FormFieldValueResponse> = {}) =>
  ({ fieldId: 1, fieldLabel: 'Is it safe?', fieldType, roleTarget: 'WORKER', ...more }) as FormFieldValueResponse;
const mine = new Set([1]);
const save = (f: FormFieldValueResponse, data = buildFieldDefaultValues([f])) => buildFieldValueDtos([f], data, mine);

describe('Yes / No answers', () => {
  it('stay blank when nobody answered', () => {
    expect(save(field('BOOLEAN'))).toEqual([]);
    expect(save(field('CHECKBOX'))).toEqual([]);
  });

  it('keep a saved No and show it as chosen', () => {
    const saved = field('BOOLEAN', { value: false as never });
    expect(buildFieldDefaultValues([saved])).toEqual({ field_1: 'false' });
    expect(save(saved)).toEqual([{ fieldId: 1, booleanValue: false }]);
  });

  it('send what was picked', () => {
    expect(save(field('BOOLEAN'), { field_1: 'true' })).toEqual([{ fieldId: 1, booleanValue: true }]);
    expect(save(field('BOOLEAN'), { field_1: 'false' })).toEqual([{ fieldId: 1, booleanValue: false }]);
  });

  it('are asked for when required', () => {
    const required = field('BOOLEAN', { required: true });
    expect(getMissingRequiredFieldLabels([required], { field_1: '' }, mine)).toEqual(['Is it safe?']);
    expect(getMissingRequiredFieldLabels([required], { field_1: 'false' }, mine)).toEqual([]);
  });

  it('can untick a saved tick', () => {
    expect(save(field('CHECKBOX', { value: true as never }), { field_1: false })).toEqual([{ fieldId: 1, booleanValue: false }]);
  });

  it('send a required empty tick box, so the form can be submitted', () => {
    expect(save(field('CHECKBOX', { required: true }))).toEqual([{ fieldId: 1, booleanValue: false }]);
  });
});

describe('changedAnswers', () => {
  const text = field('TEXT', { value: 'Kitchen' as never });

  it('sends nothing when nothing changed', () => {
    expect(changedAnswers([text], { field_1: 'Kitchen' }, mine)).toEqual([]);
    expect(changedAnswers([field('MULTI_SELECT')], { field_1: [] }, mine)).toEqual([]);
  });

  it('sends a change, and an answer that was cleared', () => {
    expect(changedAnswers([text], { field_1: 'Bathroom' }, mine)).toEqual([{ fieldId: 1, stringValue: 'Bathroom' }]);
    expect(changedAnswers([text], { field_1: '' }, mine)).toEqual([{ fieldId: 1, stringValue: '' }]);
  });

  it('leaves out what the office may not answer', () => {
    expect(changedAnswers([text], { field_1: 'Bathroom' }, new Set())).toEqual([]);
  });

  it('answers untouched required ticks only once', () => {
    const tick = field('CHECKBOX', { required: true });
    expect(untouchedTicks([tick], [], mine)).toEqual([{ fieldId: 1, booleanValue: false }]);
    expect(untouchedTicks([tick], [{ fieldId: 1, booleanValue: true }], mine)).toEqual([]);
    expect(untouchedTicks([{ ...tick, value: false as never }], [], mine)).toEqual([]);
  });
});
