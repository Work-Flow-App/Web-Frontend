import { useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import * as S from './JobOverview.styles';

interface PickMenuProps<T extends string | number> {
  /** What is being chosen, for screen readers and shown in grey before the value */
  label: string;
  showLabel?: boolean;
  value: T;
  options: { value: T; label: string }[];
  onPick: (value: T) => void;
  boxed?: boolean;
}

/** A small text button that opens a list to choose from. */
export const PickMenu = <T extends string | number>({ label, showLabel, value, options, onPick, boxed }: PickMenuProps<T>) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const chosen = options.find((option) => option.value === value)?.label ?? '';
  const Button = boxed ? S.QuietButton : S.PickButton;
  return (
    <>
      <Button aria-haspopup="menu" aria-expanded={Boolean(anchor)} aria-label={`${label}: ${chosen}`} onClick={(e) => setAnchor(e.currentTarget)}>
        {showLabel && <span className="label">{label}</span>}
        <span className="value">{chosen}</span>
        <ExpandMoreRoundedIcon />
      </Button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { borderRadius: '16px', mt: 0.75, maxWidth: 'min(420px, calc(100vw - 32px))' } } }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === value}
            onClick={() => {
              setAnchor(null);
              onPick(option.value);
            }}
            sx={{ minHeight: 48, minWidth: 200, gap: 1.5, fontSize: 15, fontWeight: option.value === value ? 700 : 500, whiteSpace: 'normal' }}
          >
            <span style={{ flex: 1 }}>{option.label}</span>
            {option.value === value && <CheckRoundedIcon fontSize="small" />}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
