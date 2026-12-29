import { describe, expect, it } from 'vitest';
import type { JobResponse, JobTemplateFieldResponse } from '../../../../services/api';
import { answerText, factSize, showDate, sortFacts } from './facts';

const field = (id: number, jobFieldType: string, more: Partial<JobTemplateFieldResponse> = {}) =>
  ({ id, label: `Field ${id}`, jobFieldType, orderIndex: id, ...more }) as JobTemplateFieldResponse;
const job = (fieldValues: Record<string, unknown>) => ({ id: 1, fieldValues }) as unknown as JobResponse;

describe('job facts', () => {
  it('shows a date as the day that was typed, in any time zone', () => {
    expect(showDate('2026-12-02')).toBe('2 Dec 2026');
    expect(showDate('2026-12-02T00:00:00Z')).toBe('2 Dec 2026');
    expect(showDate('soon')).toBe('soon');
    expect(showDate(undefined)).toBe('');
  });

  it('reads yes and no answers', () => {
    expect(answerText(job({ 1: 'false' }), field(1, 'BOOLEAN'))).toBe('No');
    expect(answerText(job({}), field(1, 'BOOLEAN'))).toBe('');
  });

  it('keeps every field, with long answers first and the rest in the template order', () => {
    const fields = [field(4, 'TEXT'), field(3, 'TEXT', { required: true }), field(2, 'NUMBER'), field(1, 'TEXT')];
    const sorted = sortFacts(job({ 1: 'The pipe burst overnight and water came through the ceiling below.', 2: '250', 3: '  ' }), fields);
    expect(sorted.stories.map((f) => f.field.id)).toEqual([1]);
    expect(sorted.tiles.map((f) => [f.field.id, f.text])).toEqual([
      [2, '250'],
      [3, ''],
      [4, ''],
    ]);
    expect(sorted.needed.map((f) => f.id)).toEqual([3]);
  });

  it('makes longer facts smaller', () => {
    expect([factSize('£250'), factSize('Semi-detached house'), factSize('someone.with.a.long.name@example.com')]).toEqual(['large', 'medium', 'wide']);
  });
});
