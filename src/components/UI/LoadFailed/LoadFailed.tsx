import React from 'react';
import { Button } from '../Button';
import * as S from './LoadFailed.styles';

export interface LoadFailedProps {
  /** What didn't come, e.g. "your customers" */
  what: string;
  onRetry: () => void;
}

/** Shown in place of a list that couldn't be loaded, so it is never mistaken for an empty one. */
export const LoadFailed: React.FC<LoadFailedProps> = ({ what, onRetry }) => (
  <S.Box role="alert">
    <strong>Couldn’t load {what}</strong>
    <span>Check your connection and try again.</span>
    <Button variant="outlined" color="primary" onClick={onRetry}>
      Try again
    </Button>
  </S.Box>
);
