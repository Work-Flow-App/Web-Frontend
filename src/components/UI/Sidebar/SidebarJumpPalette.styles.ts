import { styled, Box } from '@mui/material';
import { rem } from '../Typography/utility';

export const paperSx = {
  width: 'min(560px, 92vw)',
  maxWidth: '92vw',
  m: 0,
  borderRadius: rem(16),
  overflow: 'hidden',
  boxShadow: '0 24px 60px -12px rgba(16, 24, 40, 0.4)',
};

export const SearchRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(10),
  padding: `${rem(14)} ${rem(16)}`,
  borderBottom: `${rem(1)} solid ${theme.palette.divider}`,
  color: theme.palette.text.secondary,
}));

export const SearchInput = styled('input')(({ theme }) => ({
  flex: 1,
  border: 0,
  outline: 0,
  background: 'transparent',
  fontSize: rem(16),
  fontWeight: 600,
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
}));

export const ResultList = styled(Box)({
  maxHeight: rem(340),
  overflowY: 'auto',
  padding: rem(8),
});

export const SectionLabel = styled(Box)(({ theme }) => ({
  padding: `${rem(8)} ${rem(10)} ${rem(4)}`,
  fontSize: rem(12),
  fontWeight: 700,
  color: theme.palette.text.secondary,
}));

export const ResultButton = styled('button')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(11),
  width: '100%',
  padding: rem(10),
  border: 0,
  borderRadius: rem(10),
  background: 'none',
  textAlign: 'left',
  fontSize: rem(14),
  fontWeight: 600,
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  cursor: 'pointer',

  '& .jump-icon': {
    display: 'flex',
    width: rem(20),
    height: rem(20),
    color: theme.palette.text.secondary,
  },
  '& .jump-icon svg': { width: '100%', height: '100%' },

  '&[aria-selected="true"]': {
    backgroundColor: 'rgba(119, 226, 13, 0.14)',
  },
  '&[aria-selected="true"] .jump-icon': { color: '#4D9409' },
}));

export const Empty = styled(Box)(({ theme }) => ({
  padding: `${rem(18)} ${rem(10)}`,
  fontSize: rem(14),
  color: theme.palette.text.secondary,
}));

export const FooterRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: rem(14),
  padding: `${rem(9)} ${rem(16)}`,
  borderTop: `${rem(1)} solid ${theme.palette.divider}`,
  fontSize: rem(12.5),
  fontWeight: 600,
  color: theme.palette.text.secondary,
}));
