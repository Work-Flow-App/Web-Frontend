import React, { useState } from 'react';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { Need, NeedAction } from './jobRules';
import * as S from './JobOverview.styles';

interface NextUpProps {
  needs: Need[];
  /** Said when there is nothing to do */
  calmText: string;
  calmNote?: string;
  busy: boolean;
  onAct: (action: NeedAction) => void;
}

/** The one thing to do next, with anything else a tap away. */
export const NextUp: React.FC<NextUpProps> = ({ needs, calmText, calmNote, busy, onAct }) => {
  const [showAll, setShowAll] = useState(false);
  const [first, ...rest] = needs;

  if (!first) {
    return (
      <S.NextPanel aria-label="Do next">
        <S.NeedTitle>{calmText}</S.NeedTitle>
        {calmNote && <S.NeedText>{calmNote}</S.NeedText>}
      </S.NextPanel>
    );
  }

  const row = (need: Need, more: boolean) => (
    <S.NeedRow key={need.key} $more={more}>
      <div>
        <S.NeedTitle $small={more}>{need.title}</S.NeedTitle>
        <S.NeedText>{need.text}</S.NeedText>
      </div>
      <S.NeedActions>
        {need.actions.map(({ label, action }, i) => {
          const Button = i === 0 ? S.MainButton : S.InkButton;
          return (
            <Button key={label} disabled={busy} onClick={() => onAct(action)}>
              {label}
            </Button>
          );
        })}
      </S.NeedActions>
    </S.NeedRow>
  );

  return (
    <S.NextPanel aria-label="Do next">
      {row(first, false)}
      {rest.length > 0 && (
        <S.MoreNeeds $open={showAll} aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show less' : `${rest.length} more to do`}
          <ExpandMoreRoundedIcon />
        </S.MoreNeeds>
      )}
      {showAll && rest.map((need) => row(need, true))}
    </S.NextPanel>
  );
};
