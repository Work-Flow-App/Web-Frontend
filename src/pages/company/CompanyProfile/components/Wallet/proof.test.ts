import { describe, expect, it } from 'vitest';
import { headlineOf, proofOf, shownText } from './proof';

const TODAY = '2026-12-25';
const posts = [
  { id: 1, isPublic: true, attachments: [{ id: 5, fileType: 'image/jpeg', fileUrl: 'a', thumbnailUrl: 't' }, { id: 6, fileType: 'application/pdf', fileUrl: 'b' }] },
  { id: 2, isPublic: false, attachments: [{ id: 7, fileType: 'image/png', fileUrl: 'secret' }] },
  { id: 3, isPublic: true, attachments: null },
] as never;
const papers = [
  { id: 1, title: 'Gas Safe', isPublic: true, validityEndDate: '2026-12-24' },
  { id: 2, title: 'Insurance', isPublic: false },
] as never;

describe('proof for new customers', () => {
  it('counts only what customers can see, and never shows a private photo', () => {
    const proof = proofOf(posts, papers, TODAY);
    expect(proof).toEqual({ studies: { shown: 2, hidden: 1 }, papers: { shown: 1, hidden: 1, outOfDate: 1 }, photos: [{ id: 5, url: 't' }], names: ['Gas Safe'] });
    expect(headlineOf(proof)).toBe('2 case studies and 1 certificate');
    expect(shownText(proof.studies)).toBe('2 on your page, 1 private');
  });

  it('has nothing to say without any', () => {
    const none = proofOf([], [], TODAY);
    expect(headlineOf(none)).toBe('');
    expect(shownText(none.studies)).toBe('None yet');
  });
});
