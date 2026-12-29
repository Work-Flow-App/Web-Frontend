import { Box, Typography, styled } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
const FLOAT = '0 6px 20px rgba(12,14,11,0.2)';
const FOCUS_RING = { outline: `2px solid ${LIME}`, outlineOffset: rem(1) };

export const Container = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: rem(16),
  border: `${rem(1)} solid ${theme.palette.divider}`,
  padding: rem(20),
  display: 'flex',
  flexDirection: 'column',
  height: rem(380),
  width: '100%',
  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
  boxSizing: 'border-box',

  // The status buttons take two rows on a phone, so the map keeps its height
  [theme.breakpoints.down('sm')]: { height: rem(430), padding: rem(16) },
}));

export const Header = styled(Box)({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: rem(12),
  flexShrink: 0,
});

export const TitleText = styled(Typography)(({ theme }) => ({
  fontSize: rem(16),
  fontWeight: 700,
  color: theme.palette.text.primary,
}));

export const ActionLink = styled('button')(({ theme }) => ({
  padding: `${rem(12)} 0`,
  margin: `${rem(-12)} 0`,
  border: 'none',
  background: 'none',
  fontFamily: 'inherit',
  fontSize: rem(14),
  fontWeight: 600,
  color: theme.palette.text.primary,
  cursor: 'pointer',
  '&:hover': { textDecoration: 'underline' },
  '&:focus-visible': FOCUS_RING,
}));

export const MapWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  flex: 1,
  minHeight: 0,
  borderRadius: rem(12),
  overflow: 'hidden',
  border: `${rem(1)} solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.action.hover,
  position: 'relative',
}));

/** Fills the map's place while it loads, or when it can't. */
export const Message = styled(Box)(({ theme }) => ({
  height: '100%',
  padding: rem(20),
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  fontSize: rem(13),
  color: theme.palette.text.secondary,
}));

export const FarButton = styled('button')(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  top: rem(10),
  left: rem(10),
  height: rem(34),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(999),
  border: 'none',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontFamily: 'inherit',
  fontSize: rem(12),
  fontWeight: 700,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  boxShadow: FLOAT,
  '&:focus-visible': FOCUS_RING,
}));

export const EmptyNote = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: `min(${rem(260)}, 85%)`,
  padding: rem(14),
  borderRadius: rem(12),
  textAlign: 'center',
  fontSize: rem(13),
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  boxShadow: FLOAT,
}));

export const JobCard = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  left: rem(10),
  right: rem(10),
  // Clear of Google's logo and terms, which have to stay visible
  bottom: rem(26),
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: rem(12),
  borderRadius: rem(14),
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  boxShadow: FLOAT,
}));

export const JobText = styled('div')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  fontSize: rem(12),
  lineHeight: 1.45,
  '& b': { fontSize: rem(14) },
  '& > *': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& span': { color: theme.palette.text.secondary },
}));

export const OpenButton = styled('button')({
  flex: 'none',
  minHeight: rem(40),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(10),
  border: 'none',
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: rem(13),
  fontWeight: 700,
  color: INK,
  backgroundColor: LIME,
  '&:focus-visible': { outline: `2px solid ${INK}`, outlineOffset: rem(1) },
});

export const StatusRow = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(4),
  marginTop: rem(10),
  flexShrink: 0,
});

export const StatusButton = styled('button')<{ $active: boolean }>(({ theme, $active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(5),
  minHeight: rem(30),
  '@media (pointer: coarse)': { minHeight: rem(44) },
  padding: `0 ${rem(8)}`,
  borderRadius: rem(8),
  border: 'none',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontFamily: 'inherit',
  fontSize: rem(12),
  fontWeight: 600,
  color: $active ? floowColors.white : theme.palette.text.primary,
  backgroundColor: $active ? INK : 'transparent',
  // Keeps the chosen one visible on the dark theme's own dark card
  boxShadow: $active && theme.palette.mode === 'dark' ? `inset 0 0 0 1px ${LIME}` : 'none',
  '& b': { fontWeight: 800, fontVariantNumeric: 'tabular-nums' },
  '&:hover:not(:disabled)': { backgroundColor: $active ? INK : theme.palette.action.hover },
  '&:disabled': { cursor: 'default', opacity: 0.6 },
  '&:focus-visible': FOCUS_RING,

  [theme.breakpoints.down('sm')]: { minHeight: rem(40) },
}));

export const Dot = styled('span')<{ $color: string }>(({ $color }) => ({
  flex: 'none',
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: $color,
}));
