import { Box, Typography, Tabs, Tab, styled } from '@mui/material';
import { rem } from '../../../components/UI/Typography/utility';

export const FieldRow = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(4),
}));

export const FieldLabel = styled(Typography)(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.colors?.grey_500 || theme.palette.text.secondary,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}));

interface FieldValueProps {
  $empty?: boolean;
}

export const FieldValue = styled(Typography, {
  shouldForwardProp: (prop) => prop !== '$empty',
})<FieldValueProps>(({ theme, $empty }) => ({
  fontSize: rem(15),
  fontWeight: 400,
  fontStyle: $empty ? 'italic' : 'normal',
  color: $empty
    ? theme.palette.colors?.grey_400 || theme.palette.text.disabled
    : theme.palette.colors?.grey_900 || theme.palette.text.primary,
  '@media (max-width: 1366px)': {
    fontSize: rem(14),
  },
}));

export const LoadingContainer = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: rem(300),
}));


/* ── Tabs ───────────────────────────────────────────────────────────── */

export const TabsWrapper = styled(Box)(({ theme }) => ({
  borderTop: `1px solid ${theme.palette.colors?.grey_100 || theme.palette.divider}`,
  padding: `0 ${rem(28)}`,
  '@media (max-width: 600px)': {
    padding: `0 ${rem(16)}`,
  },
}));

export const StyledTabs = styled(Tabs)(({ theme }) => ({
  minHeight: rem(44),
  '& .MuiTabs-indicator': {
    backgroundColor: theme.palette.success.main,
    height: rem(3),
    borderRadius: `${rem(3)} ${rem(3)} 0 0`,
    '@media (max-width: 600px)': {
      display: 'none',
    },
  },
  '@media (max-width: 600px)': {
    minHeight: 'auto',
    '& .MuiTabs-flexContainer': {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: rem(8),
      padding: `${rem(12)} 0`,
    },
  },
}));

export const StyledTab = styled(Tab)(({ theme }) => ({
  fontFamily: "'Inter', sans-serif",
  fontWeight: 600,
  fontSize: rem(14.5),
  textTransform: 'none',
  minHeight: rem(44),
  padding: `${rem(16)} ${rem(4)}`,
  marginRight: rem(22),
  color: theme.palette.colors?.grey_400 || theme.palette.text.secondary,
  '&.Mui-selected': {
    color: theme.palette.colors?.grey_900 || theme.palette.text.primary,
  },
  '@media (max-width: 600px)': {
    marginRight: 0,
    maxWidth: 'none',
    minWidth: 0,
    width: '100%',
    padding: `${rem(12)} ${rem(8)}`,
    minHeight: 'auto',
    borderBottom: `${rem(2)} solid ${theme.palette.colors?.grey_100 || theme.palette.divider}`,
    '&.Mui-selected': {
      borderBottom: `${rem(2)} solid ${theme.palette.success.main}`,
    },
  },
}));

export const TabContent = styled(Box)(() => ({
  width: '100%',
}));

/* ── Icon-row info list (read-only Overview) ───────────────────────── */

/* ── Empty state cards (Address / Bank) ────────────────────────────── */
