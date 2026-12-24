import React from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import * as S from '../JobsMap/JobsMap.styles';

interface MapSearchFieldProps {
  value: string;
  placeholder: string;
  label: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
  onEscape?: () => void;
}

export const MapSearchField: React.FC<MapSearchFieldProps> = ({ value, placeholder, label, onChange, onFocus, onEscape }) => (
  <S.SearchRow>
    <SearchRoundedIcon fontSize="small" />
    <S.SearchInput
      type="text"
      value={value}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      onFocus={onFocus}
      onKeyDown={(e) => e.key === 'Escape' && onEscape?.()}
    />
    {value && (
      <S.ClearButton type="button" aria-label="Clear search" onClick={() => onChange('')}>
        ×
      </S.ClearButton>
    )}
  </S.SearchRow>
);
