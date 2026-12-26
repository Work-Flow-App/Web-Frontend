import type { CompanyDocumentResponse, CompanyPostResponse } from '../../../../../services/api';

/** What new customers can see on the web page, and what's still kept back. */
export interface Proof {
  studies: { shown: number; hidden: number };
  papers: { shown: number; hidden: number; outOfDate: number };
  /** Pictures from the shown case studies, newest first */
  photos: { id: number; url: string }[];
  /** Names of the shown certificates */
  names: string[];
}

const isPicture = ({ fileType = '', fileName = '' }: { fileType?: string; fileName?: string }) => /^image\//i.test(fileType) || /\.(jpe?g|png|webp|gif|avif)$/i.test(fileName);
const PHOTOS = 4;

export const proofOf = (posts: CompanyPostResponse[], documents: CompanyDocumentResponse[], today: string): Proof => {
  const studies = posts.filter((post) => post.isPublic);
  const papers = documents.filter((paper) => paper.isPublic);
  return {
    studies: { shown: studies.length, hidden: posts.length - studies.length },
    papers: { shown: papers.length, hidden: documents.length - papers.length, outOfDate: papers.filter(({ validityEndDate }) => validityEndDate && validityEndDate.slice(0, 10) < today).length },
    photos: studies
      .flatMap((post) => post.attachments ?? [])
      .filter(isPicture)
      .flatMap(({ id, thumbnailUrl, fileUrl }) => (id && (thumbnailUrl || fileUrl) ? [{ id, url: (thumbnailUrl || fileUrl)! }] : []))
      .slice(0, PHOTOS),
    names: papers.flatMap(({ title, fileName }) => title || fileName || []),
  };
};

const count = (number: number, one: string, more: string) => `${number} ${number === 1 ? one : more}`;
/** "3 case studies and 1 certificate". Empty when nothing is shown. */
export const headlineOf = ({ studies, papers }: Proof) =>
  [studies.shown && count(studies.shown, 'case study', 'case studies'), papers.shown && count(papers.shown, 'certificate', 'certificates')].filter(Boolean).join(' and ');
/** "2 on your page, 1 private" */
export const shownText = ({ shown, hidden }: { shown: number; hidden: number }) =>
  !shown && !hidden ? 'None yet' : [`${shown} on your page`, hidden && `${hidden} private`].filter(Boolean).join(', ');
