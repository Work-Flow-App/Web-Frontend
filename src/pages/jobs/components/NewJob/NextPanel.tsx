import React from 'react';
import { InkButton, NeedText, NeedTitle } from '../JobOverview/JobOverview.styles';
import { MainButton } from '../../../../components/UI/PageParts/PageParts.styles';
import * as S from './NewJob.styles';

export interface NextStep {
  title: string;
  text: string;
  main?: { label: string; onClick: () => unknown };
  other?: { label: string; onClick: () => void };
}

/** The dark panel with the one thing to do now. */
export const NextPanel: React.FC<{ step: NextStep; busy: boolean }> = ({ step: { title, text, main, other }, busy }) => (
  <S.Panel aria-label="Do next" aria-live="polite">
    <NeedTitle>{title}</NeedTitle>
    <NeedText>{text}</NeedText>
    {(main || other) && (
      <S.PanelButtons>
        {main && (
          <MainButton disabled={busy} onClick={() => void main.onClick()}>
            {main.label}
          </MainButton>
        )}
        {other && (
          <InkButton disabled={busy} onClick={other.onClick}>
            {other.label}
          </InkButton>
        )}
      </S.PanelButtons>
    )}
  </S.Panel>
);
