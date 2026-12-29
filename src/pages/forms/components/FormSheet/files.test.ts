import { describe, expect, it, vi } from 'vitest';
import type { FormSubmissionResponse } from '../../../../services/api';
import { filesOf, filesTitle } from './files';

vi.hoisted(() => {
  const empty = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  vi.stubGlobal('sessionStorage', empty);
  vi.stubGlobal('localStorage', empty);
});

const form = (values: object[], workerName?: string) => ({ workerName, values }) as FormSubmissionResponse;
const photo = { fieldId: 1, fieldLabel: 'Photo of the wall', fieldType: 'FILE', fileName: 'IMG_1.jpg', fileUrl: 'https://files.test/1' };
const pdf = { fieldId: 3, fieldLabel: 'Report', fieldType: 'FILE', fileName: 'report.pdf', fileUrl: 'https://files.test/3', roleTarget: 'COMPANY' };

describe('the files of a form', () => {
  it('are the answered file questions, named by their question', () => {
    const files = filesOf(form([photo, { fieldId: 2, fieldLabel: 'Note', fieldType: 'TEXT', value: 'x' }, { fieldId: 4, fieldLabel: 'Empty', fieldType: 'FILE' }, pdf]));
    expect(files.map(({ fieldId, label }) => [fieldId, label])).toEqual([[1, 'Photo of the wall'], [3, 'Report']]);
    expect(filesOf({})).toEqual([]);
  });

  it('say who they are from only when the office added none', () => {
    const own = form([photo, { ...photo, fieldId: 5 }], 'Andrew Cole');
    expect(filesTitle(own, filesOf(own))).toBe('2 files from Andrew');
    const mixed = form([photo, pdf], 'Andrew Cole');
    expect(filesTitle(mixed, filesOf(mixed))).toBe('2 files');
  });
});
