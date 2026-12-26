import React from 'react';
import dayjs from 'dayjs';
import { FileThumbnail } from '../../../../components/UI/FileThumbnail';
import { openOnPlainClick } from '../../../../components/UI/FileViewer';
import { FormFieldDtoTypeEnum } from '../../../../services/api';
import type { FormFieldValueResponse } from '../../../../services/api';
import { extractFieldValue } from '../../../../utils/fieldValueHelper';
import { fieldFormName, formatFieldValueDisplay, renderEditableField } from '../../utils/formFieldRender';
import { FileFieldUploadButton } from '../FileFieldUploadButton';
import { isAnswered, questionOf } from '../TrafficLight/lights';
import { TickBox, YesNo } from './YesNo';
import * as S from './FormSheet.styles';

interface SheetQuestionProps {
  value: FormFieldValueResponse;
  editable: boolean;
  /** The form is back, so a blank will stay blank */
  finished: boolean;
  uploading: boolean;
  onUpload: (file: File) => void;
  /** Opens its file full size */
  onOpen: () => void;
}

const answerBox = (value: FormFieldValueResponse) => {
  const props = { name: fieldFormName(value.fieldId!), question: questionOf(value) };
  if (value.fieldType === FormFieldDtoTypeEnum.Boolean) return <YesNo {...props} />;
  if (value.fieldType === FormFieldDtoTypeEnum.Checkbox) return <TickBox {...props} />;
  return renderEditableField(value);
};

const answerText = (value: FormFieldValueResponse) => {
  if (value.fieldType === FormFieldDtoTypeEnum.Checkbox) return extractFieldValue(value.value) === 'true' ? 'Ticked' : 'Not ticked';
  if (value.fieldType === FormFieldDtoTypeEnum.Date) {
    const date = dayjs(extractFieldValue(value.value));
    if (date.isValid()) return date.format(date.hour() || date.minute() ? 'D MMMM YYYY, HH:mm' : 'D MMMM YYYY');
  }
  return formatFieldValueDisplay(value);
};

/** One question on the paper: its answer in blue pen, a "No" circled in red, or a box to answer it. */
export const SheetQuestion: React.FC<SheetQuestionProps> = ({ value, editable, finished, uploading, onUpload, onOpen }) => {
  if (value.fieldType === FormFieldDtoTypeEnum.Section) {
    return (
      <S.Heading>
        {questionOf(value)}
        {value.description && <small>{value.description}</small>}
      </S.Heading>
    );
  }

  const isFile = value.fieldType === FormFieldDtoTypeEnum.File;
  const answered = isAnswered(value);
  const isNo = value.fieldType === FormFieldDtoTypeEnum.Boolean && extractFieldValue(value.value) === 'false';
  return (
    <S.Question>
      <span className="ask">
        {questionOf(value)}
        {editable && value.required && <em aria-label="needed"> *</em>}
      </span>
      {value.description && <span className="help">{value.description}</span>}

      {isFile ? (
        <div className="files">
          {value.fileUrl ? (
            <S.FileLink href={value.fileUrl} target="_blank" rel="noreferrer" onClick={openOnPlainClick(onOpen)}>
              <FileThumbnail src={value.thumbnailUrl} fallback={null} />
              {value.fileName || 'Open the file'}
            </S.FileLink>
          ) : (
            !editable && <S.Answer $look="blank">{finished ? 'Not answered' : 'Nothing yet'}</S.Answer>
          )}
          {editable && <FileFieldUploadButton uploading={uploading} hasFile={!!value.fileUrl} onSelect={onUpload} />}
        </div>
      ) : editable ? (
        <div className="edit">{answerBox(value)}</div>
      ) : (
        <div>
          <S.Answer $look={isNo ? 'no' : answered ? 'given' : 'blank'}>
            {answered ? answerText(value) : finished ? 'Not answered' : 'Nothing yet'}
            {isNo && (
              <svg viewBox="0 0 90 50" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M22 9C44 1 78 6 82 23 85 40 52 48 29 45 8 42 2 27 13 15 22 6 46 3 64 9" />
              </svg>
            )}
          </S.Answer>
        </div>
      )}
    </S.Question>
  );
};
