import React from 'react';
import { Typography } from '@mui/material';
import { useNameOf } from '../../../hooks/useNameOf';
import { shortDate } from '../../../utils/shortDate';
import { muted } from '../../../theme/styleHelpers';

interface WhoDidProps {
  /** "Added by" */
  did: string;
  username?: string | null;
  on?: string;
}

/** A quiet line under something: who did it, and when. Nothing when nobody is known. */
export const WhoDid: React.FC<WhoDidProps> = ({ did, username, on }) => {
  const nameOf = useNameOf();
  if (!username) return null;
  return (
    <Typography component="span" sx={{ display: 'block', mt: 0.25, color: (theme) => muted(theme), fontSize: '0.875rem', lineHeight: 1.35 }}>
      {did} {nameOf(username)}
      {on && `, ${shortDate(on)}`}
    </Typography>
  );
};
