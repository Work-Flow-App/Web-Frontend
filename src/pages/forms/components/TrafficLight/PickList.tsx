import { useMemo, useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import * as S from './TrafficLight.styles';

const SEARCH_FROM = 8;
const MOST_SHOWN = 60;

export interface PickOption {
  value: number;
  label: string;
}

interface PickListProps {
  anchor: HTMLElement | null;
  options: PickOption[];
  value?: number;
  searchLabel: string;
  onPick: (value: number) => void;
  onClose: () => void;
}

/** A list to choose from, with a search box once it gets long. */
export const PickList = ({ anchor, options, value, searchLabel, onPick, onClose }: PickListProps) => {
  const [text, setText] = useState('');
  const long = options.length > SEARCH_FROM;
  const found = useMemo(() => {
    const words = text.toLowerCase().split(/[\s,#]+/).filter(Boolean);
    return options.filter((option) => words.every((word) => option.label.toLowerCase().includes(word))).slice(0, MOST_SHOWN);
  }, [options, text]);
  return (
    <Menu
      anchorEl={anchor}
      open={Boolean(anchor)}
      onClose={onClose}
      disableAutoFocusItem={long}
      slotProps={{
        paper: { sx: { borderRadius: '18px', mt: 0.75, width: 'min(360px, calc(100vw - 32px))', maxHeight: 'min(440px, 70vh)' } },
        transition: { onExited: () => setText('') },
      }}
    >
      {long && (
        <li role="none">
          <S.MenuSearch
            autoFocus
            fullWidth={false}
            placeholder={searchLabel}
            value={text}
            onChange={(e) => setText(e.target.value)}
            // The menu jumps to matching items as you type, which would steal the letters
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                // Otherwise the same key press opens the list again once it has closed
                e.preventDefault();
                if (found[0]) onPick(found[0].value);
              } else if (e.key !== 'Escape' && e.key !== 'ArrowDown' && e.key !== 'Tab') {
                e.stopPropagation();
              }
            }}
            inputProps={{ 'aria-label': searchLabel }}
          />
        </li>
      )}
      {found.map((option) => (
        <MenuItem
          key={option.value}
          selected={option.value === value}
          onClick={() => onPick(option.value)}
          sx={{ minHeight: 50, gap: 1.5, fontSize: 16, fontWeight: option.value === value ? 700 : 600, whiteSpace: 'normal' }}
        >
          <span style={{ flex: 1, overflowWrap: 'anywhere' }}>{option.label}</span>
          {option.value === value && <CheckRoundedIcon fontSize="small" />}
        </MenuItem>
      ))}
      {found.length === 0 && (
        <li role="none">
          <S.MenuEmpty>Nothing found</S.MenuEmpty>
        </li>
      )}
    </Menu>
  );
};
