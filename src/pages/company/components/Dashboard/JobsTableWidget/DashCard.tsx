import React from 'react';
import * as S from './DashCard.styles';

/** Plain card used by the redesigned dashboard sections. */
export const DashCard = S.DashCard;

export const DashCardHeader: React.FC<{ id?: string; title: string; linkLabel?: string; onLinkClick?: () => void }> = ({
  id,
  title,
  linkLabel,
  onLinkClick,
}) => (
  <S.Header>
    <S.Title id={id}>{title}</S.Title>
    {linkLabel && (
      <S.HeaderLink type="button" onClick={onLinkClick}>
        {linkLabel}
      </S.HeaderLink>
    )}
  </S.Header>
);
