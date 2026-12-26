import { describe, expect, it } from 'vitest';
import { WORDS_ONLY, linkOf, paperOf, placeOf, shortened, untilOf } from './pageRules';

const TODAY = '2026-12-26';
const paper = { id: 4, title: 'Insurance', fileUrl: 'file', thumbnailUrl: 'small' };

describe('certificates on the public page', () => {
  it('puts a PDF in the frame with its small picture', () => expect(paperOf({ ...paper, fileName: 'a.PDF' }, TODAY)).toMatchObject({ picture: 'small', file: 'file' }));
  it('puts a photo in the frame as it is', () => expect(paperOf({ ...paper, fileName: 'a.jpg' }, TODAY).picture).toBe('file'));
  it('makes a card of anything else, and still opens it', () => expect(paperOf({ ...paper, fileName: 'a.docx' }, TODAY)).toMatchObject({ picture: undefined, file: 'file' }));
  it('has nothing to open when there are only words', () => expect(paperOf({ ...paper, fileName: WORDS_ONLY }, TODAY)).toMatchObject({ picture: undefined, file: undefined }));
  it('makes a card when the server has no picture of the PDF', () => expect(paperOf({ ...paper, fileName: 'a.pdf', thumbnailUrl: undefined }, TODAY).picture).toBeUndefined());
  it('says how long it counts', () => {
    expect(untilOf('2027-06-30', TODAY)).toMatch(/^Until 30 Jun/);
    expect(untilOf(TODAY, TODAY)).toMatch(/^Until/);
    expect(untilOf('2026-12-25', TODAY)).toMatch(/^Ended/);
    expect(untilOf(undefined, TODAY)).toBe('No end date');
  });
});

it('shows the town, not the street', () => expect(placeOf({ addressLine1: '6 Quarry Lane', town: 'Southport', country: 'UK' })).toBe('Southport, UK'));
it('cuts a long headline between two words', () => {
  expect(shortened('A short one')).toBe('A short one');
  expect(shortened('We fitted a new boiler, and then the whole street wanted one', 26)).toBe('We fitted a new boiler…');
  expect(shortened('x'.repeat(80))).toHaveLength(65);
});
it('makes a link of a website typed by hand', () => expect([linkOf('a.com'), linkOf('http://a.com')]).toEqual(['https://a.com', 'http://a.com']));
