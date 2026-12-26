import type { FormSubmissionResponse } from '../../../../services/api';
import { firstNameOf, questionOf } from '../TrafficLight/lights';

/** With fewer than this, the answer itself already shows the file */
export const FILES_FROM = 2;

export interface FormFile {
  fieldId: number;
  /** The question it answers says more than a name like IMG_2041.jpg */
  label: string;
  fileName?: string;
  fileUrl: string;
  thumbnailUrl?: string;
}

/** "3 files from Andrew", or without a name when the office added one too */
export const filesTitle = (form: FormSubmissionResponse, files: FormFile[]): string => {
  const office = files.some((file) => form.values?.find((value) => value.fieldId === file.fieldId)?.roleTarget === 'COMPANY');
  return `${files.length} files${office || !form.workerName ? '' : ` from ${firstNameOf(form.workerName)}`}`;
};

/** They come with the form's answers, so showing them asks the server for nothing. */
export const filesOf = (form: FormSubmissionResponse): FormFile[] =>
  (form.values ?? []).flatMap((value) =>
    value.fieldType === 'FILE' && value.fileUrl && value.fieldId !== undefined
      ? [{ fieldId: value.fieldId, label: questionOf(value) || value.fileName || 'File', fileName: value.fileName, fileUrl: value.fileUrl, thumbnailUrl: value.thumbnailUrl }]
      : []
  );
