import { describe, expect, it } from 'vitest';
import { filesOf, htmlOf, newsOf } from './companyPosts';

const plain = (html: string) => html.replace(/<[^>]+>/g, '').trim();
const photo = { id: 1, fileName: 'a.jpg', fileUrl: 'a' };
const paper = { id: 2, fileName: 'Van rules.pdf', fileUrl: 'b' };

describe('company news', () => {
  it('takes the first line as the headline', () =>
    expect(newsOf({ content: '<p></p><h1>New van</h1><p>It comes <b>Monday</b>.</p><ul><li>Blue</li></ul>' }, plain)).toMatchObject({ title: 'New van', text: 'It comes Monday. Blue', files: '' }));
  it('names the files when there are no words', () => {
    expect(newsOf({ content: 'NULLLLLLLL', attachments: [photo, { ...photo, id: 3 }] }, plain)).toMatchObject({ title: '2 photos', text: '', files: '', photo });
    expect(newsOf({}, plain).title).toBe('News');
  });
  it('never shows the backend’s stand-in words', () => expect(htmlOf({ content: 'NULLLLLLLL' })).toBe(''));
  it('counts files', () => expect([filesOf({ attachments: [paper] }), filesOf({ attachments: [photo, paper] }), filesOf({})]).toEqual(['Van rules.pdf', '1 photo and 1 file', '']));
});
