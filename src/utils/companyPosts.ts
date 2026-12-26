import type { CompanyPostResponse } from '../services/api';
import { partitionAttachmentsByType } from './attachmentHelpers';
import { htmlToPlainText } from './htmlToPlainText';

/** The backend wants words on every post, so one with only files is saved with these */
export const NO_WORDS = 'NULLLLLLLL';

export const htmlOf = (post: CompanyPostResponse) => (post.content === NO_WORDS ? '' : (post.content ?? ''));

/** "3 photos", "Van rules.pdf" or "2 photos and 1 file" */
export const filesOf = (post: CompanyPostResponse) => {
  const { images, files } = partitionAttachmentsByType(post.attachments ?? []);
  const say = (number: number, one: string) => (number ? `${number} ${one}${number === 1 ? '' : 's'}` : '');
  if (!images.length && files.length === 1) return files[0].fileName || '1 file';
  return [say(images.length, 'photo'), say(files.length, 'file')].filter(Boolean).join(' and ');
};

/** The first line of a post as its headline, and what comes after it. */
export const newsOf = (post: CompanyPostResponse, plain = htmlToPlainText) => {
  const [title = '', ...rest] = htmlOf(post)
    .split(/<br\s*\/?>|<\/(?:p|div|li|h[1-6]|blockquote)>/i)
    .map(plain)
    .filter(Boolean);
  const files = filesOf(post);
  const photo = partitionAttachmentsByType(post.attachments ?? []).images[0];
  return { title: title || files || 'News', text: rest.join(' '), files: title ? files : '', photo };
};

/** Longer than this is a story, not a headline */
export const LONG_TITLE = 140;

const BLOCKS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE']);
const says = (node: Node) => (node.textContent ?? '').replace(/\s+/g, ' ').trim();

/** The headline, and the rest with its bold words and lists still in it. */
export const splitPost = (html: string): { title: string; body: string } => {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  let at: Element = body;
  for (;;) {
    const first = [...at.childNodes].find(says);
    if (!first || !BLOCKS.has(first.nodeName)) break;
    at = first as Element;
  }
  const line: Node[] = [];
  for (const node of [...at.childNodes]) {
    if (node.nodeName === 'BR' || BLOCKS.has(node.nodeName)) {
      if (!line.some(says)) continue;
      if (node.nodeName === 'BR') node.remove();
      break;
    }
    line.push(node);
  }
  const title = line.map((node) => node.textContent ?? '').join('').replace(/\s+/g, ' ').trim();
  line.forEach((node) => node.parentNode?.removeChild(node));
  while (at !== body && !says(at)) {
    const up: Element = at.parentElement ?? body;
    at.remove();
    at = up;
  }
  return { title, body: says(body) ? body.innerHTML : '' };
};

const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The other way round: what is saved for a headline and the words under it. */
export const joinPost = (title: string, body: string) => (title.trim() ? `<h2>${escaped(title.trim())}</h2>` : '') + body || NO_WORDS;

/** What a customer said, taken out of the words around it. */
export const takeQuote = (html: string): { quote: string; rest: string } => {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  const found = body.querySelector('blockquote');
  const quote = found ? says(found) : '';
  found?.remove();
  return { quote, rest: says(body) ? body.innerHTML : '' };
};
