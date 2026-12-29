import React from 'react';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import { FileThumbnail } from '../../../../components/UI/FileThumbnail';
import { getFileKind } from '../../../../utils/attachmentHelpers';
import type { FormFile } from './files';
import * as S from './FormSheet.styles';

interface FormFilesProps {
  files: FormFile[];
  title: string;
  onOpen: (index: number) => void;
}

/** Every photo and file of a form together, so nobody has to look for them between the answers. */
export const FormFiles: React.FC<FormFilesProps> = ({ files, title, onOpen }) => (
  <S.Files aria-label="Files">
    <h2>{title}</h2>
    <ul>
      {files.map((file, index) => {
        const kind = getFileKind(undefined, file.fileName);
        const icon = kind === 'pdf' ? <PictureAsPdfRoundedIcon /> : kind === 'image' ? <ImageOutlinedIcon /> : <InsertDriveFileOutlinedIcon />;
        return (
          <li key={file.fieldId}>
            <S.FileTile aria-label={`Open ${file.label}`} onClick={() => onOpen(index)}>
              <span className="picture">
                {/* Only the small preview: full photos would load megabytes for a glance */}
                <FileThumbnail src={file.thumbnailUrl} fallback={icon} />
              </span>
              <span className="label">{file.label}</span>
            </S.FileTile>
          </li>
        );
      })}
    </ul>
  </S.Files>
);
