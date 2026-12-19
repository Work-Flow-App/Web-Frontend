import React, { useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { FieldValue } from './JobDetailsSection.styles';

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
    <Box className="long-value" sx={{ minWidth: 0 }}>
      <FieldValue
        sx={
          expanded
            ? undefined
            : { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }
        }
      >
        {value}
      </FieldValue>
      <ButtonBase
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        sx={{ mt: 0.5, py: 0.75, fontFamily: 'inherit', fontSize: 13, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
      >
        {expanded ? 'Show less' : 'Show more'}
      </ButtonBase>
    </Box>
  );
};
