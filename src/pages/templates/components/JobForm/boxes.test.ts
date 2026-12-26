import { describe, expect, it } from 'vitest';
import type { JobTemplateFieldResponse } from '../../../../services/api';
import { boxesFrom, boxNamed, cleanChoice, moved, nextPlace, placesToSave, someUnplaced, toRequest, toUpdate, widths } from './boxes';
import { TRADES } from './trades';

const field = (id: number, over: Partial<JobTemplateFieldResponse> = {}) => ({ id, label: `Box ${id}`, name: `box_${id}`, jobFieldType: 'TEXT', required: false, options: '', orderIndex: id - 1, ...over }) as JobTemplateFieldResponse;

describe('boxes of a job form', () => {
  it('reads every kind, also the ones the API has no name for', () => {
    const kinds = boxesFrom([field(1), field(2, { options: '__PHONE__' }), field(3, { jobFieldType: 'JSON', options: '__ADDRESS__' }), field(4, { jobFieldType: 'DROPDOWN', options: 'Red, Green,,' }), field(5, { jobFieldType: 'BOOLEAN', options: null as unknown as string })]);
    expect(kinds.map((box) => box.kind)).toEqual(['words', 'phone', 'address', 'list', 'yesno']);
    expect(kinds[3].choices).toEqual(['Red', 'Green']);
  });
  it('sends a box with its place, and a plain name', () => {
    expect(toRequest(3, { label: ' Gate code? ', kind: 'phone', must: true }, 4)).toEqual({ templateId: 3, name: 'gate_code', label: 'Gate code?', jobFieldType: 'TEXT', required: true, options: '__PHONE__', orderIndex: 4 });
    expect(toRequest(3, { label: 'দরজার কোড', kind: 'words' }, 0).name).toBe('box');
  });
  it('keeps the second name and an unknown type when only the label changes', () => {
    const [box] = boxesFrom([field(1, { jobFieldType: 'REFERENCE', options: 'x' })]);
    expect(toUpdate(3, box, { ...box, label: 'New' }, 0)).toMatchObject({ name: 'box_1', label: 'New', jobFieldType: 'REFERENCE', options: 'x' });
    expect(toUpdate(3, box, { ...box, kind: 'date' }, 0)).toMatchObject({ jobFieldType: 'DATE', options: '' });
  });
  it('moves a box and saves only the places that changed', () => {
    const boxes = boxesFrom([field(1), field(2), field(3)]);
    expect(placesToSave(moved(boxes, 3, -1)).map(({ box, place }) => [box.id, place])).toEqual([[3, 1], [2, 2]]);
    expect(moved(boxes, 1, -1)).toBe(boxes);
  });
  it('puts a new box last, and notices boxes without a place', () => {
    expect(nextPlace([])).toBe(0);
    expect(nextPlace(boxesFrom([field(1, { orderIndex: 7 }), field(2, { orderIndex: 2 })]))).toBe(8);
    expect(someUnplaced(boxesFrom([field(1, { orderIndex: null as unknown as number })]))).toBe(true);
  });
  it('guesses what goes in a box from its name', () => {
    const kinds = { 'Site contact phone': 'phone', 'Warranty ends': 'date', 'Certificate expiry': 'date', 'How many rooms?': 'number', 'Is the power off?': 'yesno', 'Skip needed': 'yesno', 'Type of roof': 'list', 'Billing address': 'address', 'Alarm code': 'words', 'Update for the team': 'words', 'Friends name': 'words' };
    expect(Object.fromEntries(Object.keys(kinds).map((name) => [name, boxNamed(name).kind]))).toEqual(kinds);
    expect(boxNamed('gate  code').label).toBe('Gate code');
  });
  it('keeps commas out of choices', () => expect(cleanChoice(' Red,  dark ')).toBe('Red dark'));
  it('leaves no short box alone on a line', () => expect(widths([{ kind: 'words' }, { kind: 'date' }, { kind: 'words' }, { kind: 'list' }, { kind: 'yesno' }])).toEqual([false, false, true, true, true]));
  it('has trades whose boxes can be saved', () => {
    for (const { name, boxes } of TRADES) {
      expect(new Set(boxes.map((box) => box.label)).size, name).toBe(boxes.length);
      for (const box of boxes) if (box.kind === 'list') expect(box.choices!.every((choice) => cleanChoice(choice) === choice), box.label).toBe(true);
    }
  });
});
