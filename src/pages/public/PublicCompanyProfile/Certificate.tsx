import React, { useState } from 'react';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import type { Paper } from './pageRules';
import * as S from './PublicCompanyProfile.styles';

/** An upright sheet, until the picture says otherwise */
const UPRIGHT = 1 / Math.SQRT2;

/** A certificate on the wall: a paper in a metal frame, or a metal card when there is no paper to show. */
export const Certificate: React.FC<{ paper: Paper; company: string; metal: S.Metal }> = ({ paper, company, metal }) => {
  const [shape, setShape] = useState<number | null>(null);
  const [broken, setBroken] = useState(false);
  const framed = Boolean(paper.picture) && !broken;

  return (
    <S.Picture $look="wall" aria-label={paper.title}>
      <S.Wall $wide={Boolean(paper.file) && (!framed || (shape ?? 0) > 1)}>
        {framed ? (
          <S.Frame $metal={metal} $shape={shape ?? UPRIGHT} $ready={shape !== null}>
            <img
              src={paper.picture}
              alt={paper.title}
              onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => setShape(width && height ? width / height : UPRIGHT)}
              onError={() => setBroken(true)}
            />
            <i />
            <i />
            <i />
          </S.Frame>
        ) : (
          <S.Plate>
            <div>
              <b>{paper.title}</b>
              <VerifiedUserRoundedIcon />
            </div>
            <div>
              {paper.text && <p>{paper.text}</p>}
              <small>{company}</small>
              <small>{paper.until}</small>
            </div>
          </S.Plate>
        )}
      </S.Wall>
      {paper.file && (
        <S.OpenPaper href={paper.file} target="_blank" rel="noopener noreferrer">
          <span>Open the paper</span>
          <ArrowOutwardRoundedIcon />
        </S.OpenPaper>
      )}
    </S.Picture>
  );
};
