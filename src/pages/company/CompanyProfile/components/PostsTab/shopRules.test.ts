import { describe, expect, it } from 'vitest';
import { megabytes, sortOut, windowSays } from './shopRules';

const posts = [{ id: 1, isPublic: true, groupId: 7 }, { id: 2, isPublic: false, groupId: 7 }, { id: 3, isPublic: true }, { id: 4 }];
const ids = (list: { id?: number }[]) => list.map(({ id }) => id);

describe('the shop window', () => {
  it('puts what customers see on one side', () => {
    const { shown, kept } = sortOut(posts);
    expect([ids(shown), ids(kept)]).toEqual([[1, 3], [2, 4]]);
  });
  it('keeps to one kind of work', () => {
    const { shown, kept } = sortOut(posts, 7);
    expect([ids(shown), ids(kept)]).toEqual([[1], [2]]);
  });
  it('says what customers see', () => {
    const base = { open: true, onPlan: true, shown: 2 };
    expect(windowSays(base)).toBe('Customers see 2 things');
    expect(windowSays({ ...base, shown: 1 })).toBe('Customers see 1 thing');
    expect(windowSays({ ...base, open: false })).toMatch(/^Closed/);
    expect(windowSays({ ...base, onPlan: false })).toMatch(/Professional/);
  });
  it('says how big the photos are, never less than they are', () => expect([megabytes(10), megabytes(4.24 * 1024 * 1024), megabytes(15 * 1024 * 1024 + 1)]).toEqual(['0.1', '4.2', '16']));
});
