import React, { useState } from 'react';
import { FieldValue } from './JobDetailsSection.styles';
import * as S from './ExpandableValue.styles';

const LONG_TEXT = 140;

interface ExpandableValueProps {
  value: string;
}

/**
 * A field value that shows 3 lines and a "Show more" link when it is long.
 * The `long-value` class lets the row move the value onto its own full-width line.
 */
export const ExpandableValue: React.FC<ExpandableValueProps> = ({ value }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = value.length > LONG_TEXT || value.split('\n').length > 3;

  if (!isLong) return <FieldValue>{value}</FieldValue>;

  return (
    <S.Wrapper className="long-value">
      <FieldValue sx={expanded ? undefined : S.clampSx}>{value}</FieldValue>
      <S.Toggle onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
        {expanded ? 'Show less' : 'Show more'}
      </S.Toggle>
    </S.Wrapper>
  );
};
