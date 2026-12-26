import { styled, Box, Button, Typography } from '@mui/material';

export const LIME = '#A3E635';
export const INK = '#0C0E0B';

export const Root = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: 'calc(100vh - 200px)',
  minHeight: 520,
  borderRadius: 16,
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,

  // On a phone the map sits above the card, so nothing hides behind the app's bottom menu.
  [theme.breakpoints.down('md')]: {
    height: 'auto',
    minHeight: 0,
    overflow: 'visible',
    border: 'none',
    borderRadius: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1.5),
  },
}));

export const MapArea = styled(Box)(({ theme }) => ({
  position: 'absolute',
  inset: 0,

  [theme.breakpoints.down('md')]: {
    position: 'relative',
    inset: 'auto',
    height: '52dvh',
    minHeight: 340,
    borderRadius: 16,
    overflow: 'hidden',
    border: `1px solid ${theme.palette.divider}`,
  },
}));

export const JobChipBar = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 12,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 2,
  maxWidth: 'calc(100% - 32px)',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: 6,
  overflowX: 'auto',
  borderRadius: 999,
  backgroundColor: theme.palette.background.paper,
  boxShadow: '0 8px 24px rgba(12,14,11,0.18)',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },

  [theme.breakpoints.down('lg')]: {
    left: 12,
    right: 12,
    transform: 'none',
    maxWidth: 'none',
  },
}));

export const JobChip = styled('button', {
  shouldForwardProp: (p) => p !== 'active',
})<{ active: boolean }>(({ theme, active }) => ({
  flex: 'none',
  height: 34,
  padding: '0 14px',
  borderRadius: 999,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontSize: 13,
  fontWeight: active ? 700 : 600,
  fontFamily: 'inherit',
  color: active ? LIME : theme.palette.text.primary,
  backgroundColor: active ? INK : 'transparent',
  border: active ? `1px solid ${INK}` : `1px dashed ${theme.palette.text.disabled}`,
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));

export const ChipBarLabel = styled(Typography)(({ theme }) => ({
  flex: 'none',
  padding: '0 6px 0 10px',
  fontSize: 12,
  fontWeight: 600,
  color: theme.palette.text.secondary,
}));

export const Card = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  left: 16,
  top: 64,
  width: 380,
  maxHeight: 'calc(100% - 80px)',
  overflowY: 'auto',
  padding: theme.spacing(2.5),
  borderRadius: 22,
  backgroundColor: theme.palette.background.paper,
  boxShadow: '0 14px 40px rgba(12,14,11,0.22)',

  [theme.breakpoints.down('lg')]: {
    left: 12,
    width: 340,
  },

  [theme.breakpoints.down('md')]: {
    position: 'relative',
    left: 'auto',
    top: 'auto',
    width: 'auto',
    maxHeight: 'none',
    overflowY: 'visible',
    padding: theme.spacing(2),
    borderRadius: 16,
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: 'none',
  },
}));

export const Tag = styled('span')(({ theme }) => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 600,
  border: `1px dashed ${theme.palette.text.disabled}`,
  color: theme.palette.text.primary,
}));

export const JobTitle = styled(Typography)(({ theme }) => ({
  margin: theme.spacing(1.25, 0, 0.5),
  fontSize: 30,
  lineHeight: 1.05,
  fontWeight: 800,
  letterSpacing: '-0.02em',

  [theme.breakpoints.down('md')]: { fontSize: 24 },
}));

export const SectionLabel = styled(Typography)(({ theme }) => ({
  margin: theme.spacing(2.25, 0, 1.25),
  fontSize: 15,
  fontWeight: 700,
  [theme.breakpoints.down('md')]: { marginTop: theme.spacing(1.75) },
}));

export const WorkerRow = styled('button', {
  shouldForwardProp: (p) => p !== 'selected',
})<{ selected: boolean }>(({ theme, selected }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  minHeight: 60,
  padding: '8px 12px',
  marginBottom: 8,
  borderRadius: 16,
  cursor: 'pointer',
  textAlign: 'left',
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  backgroundColor: 'transparent',
  border: selected ? `2px solid ${theme.palette.text.primary}` : `1px solid ${theme.palette.divider}`,
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));

export const Avatar = styled('span')<{ color: string }>(({ color }) => ({
  flex: 'none',
  width: 36,
  height: 36,
  borderRadius: '50%',
  backgroundColor: color,
  color: INK,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontWeight: 800,
  fontSize: 15,
}));

export const Eta = styled('span', {
  shouldForwardProp: (p) => p !== 'best',
})<{ best?: boolean }>(({ theme, best }) => ({
  flex: 'none',
  padding: '4px 11px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
  whiteSpace: 'nowrap',
  backgroundColor: best ? LIME : theme.palette.action.hover,
  color: best ? INK : theme.palette.text.primary,
}));

export const AssignButton = styled(Button)({
  flex: 1,
  height: 52,
  borderRadius: 16,
  fontWeight: 800,
  fontSize: 15,
  textTransform: 'none',
  backgroundColor: LIME,
  color: INK,
  boxShadow: 'none',
  '&:hover': { backgroundColor: '#B6F055', boxShadow: 'none' },
  '&.Mui-disabled': { backgroundColor: 'rgba(163,230,53,0.4)', color: INK },
});

export const Note = styled(Typography)(({ theme }) => ({
  marginTop: theme.spacing(1.5),
  fontSize: 12,
  lineHeight: 1.45,
  color: theme.palette.text.secondary,
}));
