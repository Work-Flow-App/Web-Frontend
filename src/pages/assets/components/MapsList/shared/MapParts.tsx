import React from 'react';
import { Alert, CircularProgress, Typography } from '@mui/material';
import * as S from '../JobsMap/JobsMap.styles';
import { Waiting } from './MapFrame.styles';

export const MapFailed: React.FC = () => <Alert severity="error">Google Maps could not load. Check the map key and try again.</Alert>;

export const MapLoading: React.FC<{ label?: string }> = ({ label = 'Loading the map' }) => (
  <Waiting>
    <CircularProgress aria-label={label} />
  </Waiting>
);

interface FilterButtonsProps<T extends string> {
  label: string;
  options: { value: T; label: string; dot?: string }[];
  chosen: T;
  countOf: (value: T) => number;
  onPick: (value: T) => void;
}

/** One button per kind of pin, each with how many there are. */
export const FilterButtons = <T extends string>({ label, options, chosen, countOf, onPick }: FilterButtonsProps<T>) => (
  <S.StatusGrid role="group" aria-label={label}>
    {options.map((option) => (
      <S.StatusButton key={option.value} type="button" active={chosen === option.value} aria-pressed={chosen === option.value} onClick={() => onPick(option.value)}>
        <span className="count">{countOf(option.value)}</span>
        <span className="label">
          {option.dot && <S.Dot dot={option.dot} />}
          {option.label}
        </span>
      </S.StatusButton>
    ))}
  </S.StatusGrid>
);

export const NothingOnMap: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <S.Card sx={{ left: '50%', bottom: 'auto', top: '55%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
    <Typography fontWeight={700}>{title}</Typography>
    <Typography variant="body2" color="text.secondary">
      {text}
    </Typography>
  </S.Card>
);
