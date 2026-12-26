import { styled, Box } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** Too narrow for three counters side by side */
const SMALL_PHONE = '@media (max-width: 374.95px)';
const FLOAT = '0 10px 30px rgba(12,14,11,0.2)';

export const Root = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: 'calc(100vh - 200px)',
  minHeight: 520,
  borderRadius: 16,
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,

  // On a phone the map sits above the card, clear of the app's bottom menu.
  [theme.breakpoints.down('md')]: {
    height: 'auto',
    minHeight: 0,
    overflow: 'visible',
    border: 'none',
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
    height: '62dvh',
    minHeight: 380,
    borderRadius: 16,
    overflow: 'hidden',
    border: `1px solid ${theme.palette.divider}`,
  },
}));

export const TopBar = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  top: 12,
  left: 12,
  right: 12,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  pointerEvents: 'none',
  '& > *': { pointerEvents: 'auto' },

  [theme.breakpoints.up('md')]: {
    right: 'auto',
    width: 520,
  },
}));

/** One counter per filter: a single row on a computer, three across on a phone. */
export const StatusGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridAutoFlow: 'column',
  gap: rem(2),

  [theme.breakpoints.down('md')]: { gridAutoFlow: 'row', gridTemplateColumns: 'repeat(3, auto)' },
  [SMALL_PHONE]: { gridTemplateColumns: '1fr 1fr' },
}));

export const StatusButton = styled('button', {
  shouldForwardProp: (p) => p !== 'active',
})<{ active: boolean }>(({ theme, active }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(2),
  minWidth: 0,
  padding: `${rem(8)} ${rem(9)}`,
  border: 'none',
  borderRadius: rem(12),
  cursor: 'pointer',
  fontFamily: 'inherit',
  textAlign: 'left',
  color: active ? floowColors.white : theme.palette.text.primary,
  backgroundColor: active ? INK : 'transparent',
  // Keeps the chosen one visible on the dark theme's own dark panel
  boxShadow: active && theme.palette.mode === 'dark' ? `inset 0 0 0 1px ${LIME}` : 'none',
  transition: 'background-color .15s',
  '& .count': { fontSize: rem(22), fontWeight: 800, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' },
  '& .label': {
    display: 'flex',
    alignItems: 'center',
    gap: rem(5),
    fontSize: rem(12),
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  '&:hover': { backgroundColor: active ? INK : theme.palette.action.hover },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: rem(1) },

  [theme.breakpoints.down('md')]: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: rem(5),
    padding: `${rem(9)} ${rem(7)}`,
    '& .count': { fontSize: rem(14) },
  },
  [SMALL_PHONE]: { padding: `${rem(7)} ${rem(8)}` },
}));

export const Dot = styled('span', { shouldForwardProp: (p) => p !== 'dot' })<{ dot: string }>(({ dot }) => ({
  flex: 'none',
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: dot,
}));

/** The two things that need doing: give a job a worker, give a job an address. */
export const TodoRow = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: rem(6),
  marginTop: rem(8),
  paddingTop: rem(8),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

export const TodoButton = styled('button', {
  shouldForwardProp: (p) => p !== 'active',
})<{ active: boolean }>(({ theme, active }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  minWidth: 0,
  minHeight: rem(40),
  padding: `0 ${rem(10)}`,
  border: 'none',
  borderRadius: rem(10),
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: rem(13),
  fontWeight: 600,
  whiteSpace: 'nowrap',
  color: active ? INK : theme.palette.text.primary,
  backgroundColor: active ? LIME : theme.palette.action.hover,
  '& svg': { flex: 'none', fontSize: rem(18) },
  '& .count': { marginLeft: 'auto', fontWeight: 800, fontVariantNumeric: 'tabular-nums' },
  '&:disabled': { cursor: 'default', opacity: 0.55 },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: rem(1) },

  [theme.breakpoints.down('md')]: { fontSize: rem(12.5), gap: rem(5), padding: `0 ${rem(8)}`, '& svg': { fontSize: rem(16) } },
  [SMALL_PHONE]: { '& svg': { display: 'none' } },
}));

export const MissingList = styled(Box)({ marginTop: rem(8), maxHeight: rem(230), overflowY: 'auto' });

export const MissingHint = styled('p')(({ theme }) => ({
  margin: `0 ${rem(10)} ${rem(4)}`,
  fontSize: rem(13),
  lineHeight: 1.4,
  color: theme.palette.text.secondary,
}));

export const Floating = styled('button')(({ theme }) => ({
  height: 40,
  padding: '0 16px',
  borderRadius: 999,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontSize: 13,
  fontWeight: 700,
  fontFamily: 'inherit',
  border: 'none',
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  boxShadow: FLOAT,
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));

export const BottomRight = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  right: 12,
  // Clear of Google's logo and terms, which have to stay visible
  bottom: 30,
  display: 'flex',
  gap: theme.spacing(1),
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
}));

export const TopRight = styled(Box)({
  position: 'absolute',
  zIndex: 2,
  right: 64,
  top: 12,
});

export const Switch = styled('span', {
  shouldForwardProp: (p) => p !== 'on',
})<{ on: boolean }>(({ on }) => ({
  position: 'relative',
  width: 36,
  height: 20,
  borderRadius: 999,
  backgroundColor: on ? '#4D7C0F' : '#C9CEC6',
  transition: 'background-color .15s',
  '&::after': {
    content: '""',
    position: 'absolute',
    top: 2,
    left: on ? 18 : 2,
    width: 16,
    height: 16,
    borderRadius: '50%',
    backgroundColor: '#fff',
    transition: 'left .15s',
  },
}));

export const Card = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  left: 12,
  bottom: 12,
  width: 360,
  padding: theme.spacing(2),
  borderRadius: 20,
  backgroundColor: theme.palette.background.paper,
  boxShadow: FLOAT,

  [theme.breakpoints.down('md')]: {
    position: 'relative',
    left: 'auto',
    bottom: 'auto',
    width: 'auto',
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: 'none',
    borderRadius: 16,
  },
}));

export const StatusTag = styled('span')<{ tint: string }>(({ tint }) => ({
  display: 'inline-block',
  padding: '3px 10px',
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
  color: INK,
  backgroundColor: `${tint}33`,
  borderLeft: `3px solid ${tint}`,
}));

export const Actions = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1.5),
}));

export const ActionButton = styled('button', {
  shouldForwardProp: (p) => p !== 'kind',
})<{ kind: 'lime' | 'ink' | 'ghost' }>(({ theme, kind }) => ({
  flex: 1,
  height: 42,
  borderRadius: 12,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 700,
  fontFamily: 'inherit',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  textDecoration: 'none',
  border: kind === 'ghost' ? `1px solid ${theme.palette.divider}` : 'none',
  color: kind === 'ink' ? '#fff' : kind === 'lime' ? INK : theme.palette.text.primary,
  backgroundColor: kind === 'ink' ? INK : kind === 'lime' ? LIME : 'transparent',
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));

export const Bar = styled('span')(({ theme }) => ({
  display: 'block',
  height: 5,
  marginTop: 5,
  borderRadius: 3,
  overflow: 'hidden',
  backgroundColor: theme.palette.action.disabledBackground,
  '& > span': { display: 'block', height: '100%', borderRadius: 3, backgroundColor: '#2196f3' },
}));

export const SearchCard = styled(Box)(({ theme }) => ({
  padding: theme.spacing(0.75, 1, 1),
  borderRadius: 22,
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.background.paper : '#fff',
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: FLOAT,
}));

export const SearchRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.25),
  height: 46,
  padding: theme.spacing(0, 1),
  color: theme.palette.text.secondary,
  borderBottom: `1px solid ${theme.palette.divider}`,
  marginBottom: theme.spacing(1),
}));

export const SearchInput = styled('input')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  height: '100%',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  fontSize: 15,
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  '&::placeholder': { color: theme.palette.text.secondary, opacity: 1 },
  '&:focus-visible': { outline: 'none' },
}));

export const ClearButton = styled('button')(({ theme }) => ({
  width: 26,
  height: 26,
  borderRadius: '50%',
  border: 'none',
  cursor: 'pointer',
  fontSize: 18,
  lineHeight: 1,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.action.hover,
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));

export const Results = styled(Box)(({ theme }) => ({
  margin: theme.spacing(-0.5, 0, 1),
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
}));

export const ResultRow = styled('button')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  width: '100%',
  padding: '8px 10px',
  border: 'none',
  borderRadius: 12,
  cursor: 'pointer',
  textAlign: 'left',
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  backgroundColor: 'transparent',
  '& .text': { display: 'flex', flexDirection: 'column', minWidth: 0, fontSize: 12 },
  '& .text b': { fontSize: 13 },
  '& .text span': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.7 },
  '&:hover, &:focus-visible': { backgroundColor: theme.palette.action.hover, outline: 'none' },
}));

export const ResultBadge = styled('span', {
  shouldForwardProp: (p) => p !== 'badge',
})<{ badge: string }>(({ badge }) => ({
  flex: 'none',
  width: 28,
  height: 28,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 12,
  fontWeight: 800,
  color: '#fff',
  backgroundColor: badge,
}));

export const NoResults = styled('div')(({ theme }) => ({
  padding: theme.spacing(1, 1.25),
  fontSize: 13,
  color: theme.palette.text.secondary,
}));
