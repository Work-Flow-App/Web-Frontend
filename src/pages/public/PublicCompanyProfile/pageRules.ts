import type { CompanyDocumentResponse, CompanyPostResponse, PublicCompanyProfileResponse } from '../../../services/api';
import { getFileKind, partitionAttachmentsByType, type AttachmentLike } from '../../../utils/attachmentHelpers';
import { LONG_TITLE, htmlOf, newsOf, splitPost, takeQuote } from '../../../utils/companyPosts';
import { htmlToPlainText } from '../../../utils/htmlToPlainText';
import { shortDate } from '../../../utils/shortDate';

export const VIEWS = ['work', 'certificates', 'about'] as const;
export type View = (typeof VIEWS)[number];

/** A job as the page shows it: its name on the left, its photos or its words on the right. */
export interface Work {
  id: number;
  title: string;
  /** "Boilers, November 2026" */
  when: string;
  body: string;
  photos: AttachmentLike[];
  files: AttachmentLike[];
  /** Fills the big card when there is no photo */
  words: string;
  quote: boolean;
}
/** Some people write one long piece without a headline. The start of it is enough for the list. */
export const shortened = (text: string, most = 64) => (text.length <= most ? text : `${text.slice(0, text.lastIndexOf(' ', most) > 20 ? text.lastIndexOf(' ', most) : most).replace(/[\s,.;:]+$/, '')}…`);
/** Longer than this doesn't fit on the big card */
const FITS = 220;

const monthOf = (day?: string) => {
  const date = day ? new Date(day) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';
};

export const workOf = (post: CompanyPostResponse): Work => {
  const { images: photos, files } = partitionAttachmentsByType(post.attachments ?? []);
  const found = splitPost(htmlOf(post));
  const parts = found.title.length > LONG_TITLE ? { title: shortened(found.title), body: htmlOf(post) } : found;
  // Without words, the kind of work says more than "1 photo"
  const title = parts.title || (photos.length ? post.groupName || 'A finished job' : newsOf(post).title);
  const work = { id: post.id ?? 0, title, when: [post.groupName, monthOf(post.createdAt)].filter(Boolean).join(', '), body: parts.body, photos, files, words: title, quote: false };
  if (photos.length) return work;
  const { quote, rest } = takeQuote(parts.body);
  if (quote) return { ...work, words: quote, quote: true, body: rest };
  const text = htmlToPlainText(parts.body);
  return text && text.length <= FITS ? { ...work, words: text, body: '' } : work;
};

// ── Certificates ─────────────────────────────────────────────────────────────

/** The server wants a file with every certificate, so one with only words is saved with a small one of this name. */
export const WORDS_ONLY = 'only-words.txt';
export const isWordsOnly = ({ fileName }: CompanyDocumentResponse) => fileName === WORDS_ONLY;

export interface Paper {
  id: number;
  title: string;
  text: string;
  until: string;
  /** The picture that goes in the frame. Without one it becomes a metal card. */
  picture?: string;
  /** The paper itself, to check it */
  file?: string;
}

export const untilOf = (end: string | undefined, today: string) => (!end ? 'No end date' : end.slice(0, 10) < today ? `Ended ${shortDate(end)}` : `Until ${shortDate(end)}`);

export const paperOf = (paper: CompanyDocumentResponse, today: string): Paper => {
  const kind = getFileKind(undefined, paper.fileName);
  return {
    id: paper.id ?? 0,
    title: paper.title || paper.fileName || 'Certificate',
    text: paper.description ?? '',
    until: untilOf(paper.validityEndDate, today),
    // A photo is sharp as it is; of a PDF the server only makes a small picture of the first page
    picture: kind === 'image' ? paper.fileUrl : kind === 'pdf' ? paper.thumbnailUrl : undefined,
    file: isWordsOnly(paper) ? undefined : paper.fileUrl,
  };
};

/** The town is enough here: some people work from home. */
export const placeOf = (address?: PublicCompanyProfileResponse['address']) => [address?.town, address?.country].filter(Boolean).join(', ');
export const linkOf = (website: string) => (/^https?:\/\//i.test(website) ? website : `https://${website}`);
