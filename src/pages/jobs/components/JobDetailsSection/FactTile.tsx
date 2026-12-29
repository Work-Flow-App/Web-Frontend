import React from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { factSize } from './facts';
import * as S from './JobDetailsSection.styles';

interface FactTileProps {
  label: string;
  /** Empty when nobody has filled it in yet */
  text?: string;
  /** Stands out while it's empty */
  needed?: boolean;
  /** What tapping it does; without it the fact is only for reading */
  onClick?: () => void;
  /** What tapping does, when it isn't adding or changing */
  verb?: string;
}

/** One fact about a job: its name, and the answer or a way to add it */
export const FactTile: React.FC<FactTileProps> = ({ label, text, needed, onClick, verb }) => {
  const content = (
    <>
      <small>{label}</small>
      {text || (
        <S.AddThis $needed={Boolean(needed)}>
          <AddRoundedIcon />
          Add
        </S.AddThis>
      )}
    </>
  );
  const size = text ? factSize(text) : 'medium';
  if (!onClick) return <S.StillFact $size={size}>{content}</S.StillFact>;
  return (
    <S.Fact $size={size} onClick={onClick} aria-label={text ? `${verb ?? 'Change'} ${label}: ${text}` : `Add ${label}`}>
      {content}
    </S.Fact>
  );
};
