import React, { useId, useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { alpha } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

interface CollapsibleGroupProps {
  title: string;
  /** Small pill after the title, e.g. the number of fields. */
  count?: number | string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/** A group of rows with a tappable header, so long panels can be folded away. */
export const CollapsibleGroup: React.FC<CollapsibleGroupProps> = ({ title, count, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <Box>
      <ButtonBase
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={bodyId}
        sx={(theme) => ({
          fontFamily: 'inherit',
          width: '100%',
          justifyContent: 'flex-start',
          gap: 1,
          px: 2.5,
          py: 1.25,
          minHeight: 48,
          textAlign: 'left',
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.mode === 'dark' ? '#A3E635' : '#16181B'}`,
            outlineOffset: -2,
          },
        })}
      >
        <Box sx={{ fontFamily: 'inherit', fontSize: 13, fontWeight: 700, color: 'text.primary' }}>{title}</Box>
        {count !== undefined && (
          <Box
            sx={(theme) => ({
              fontSize: 12,
              fontWeight: 600,
              color: 'text.secondary',
              px: 1,
              borderRadius: 999,
              backgroundColor: alpha(theme.palette.text.primary, 0.07),
            })}
          >
            {count}
          </Box>
        )}
        <Box
          aria-hidden
          sx={(theme) => ({
            ml: 'auto',
            width: 24,
            height: 24,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            backgroundColor: theme.palette.mode === 'dark' ? '#A3E635' : '#16181B',
            color: theme.palette.mode === 'dark' ? '#16181B' : '#A3E635',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform .2s ease',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          })}
        >
          <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
        </Box>
      </ButtonBase>
      <Box id={bodyId} hidden={!open}>
        {children}
      </Box>
    </Box>
  );
};
