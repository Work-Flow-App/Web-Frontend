import type { CompanyPostResponse } from '../../../../services/api';
import { partitionAttachmentsByType } from '../../../../utils/attachmentHelpers';
import { htmlToPlainText } from '../../../../utils/htmlToPlainText';

/** The backend wants words on every post, so one with only files is saved with these */
const NO_WORDS = 'NULLLLLLLL';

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
