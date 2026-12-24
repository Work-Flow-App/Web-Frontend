import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card, muted } from '../JobOverview/JobOverview.styles';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const red = (theme: Theme) => (isDark(theme) ? '#FF9A8F' : '#B42318');
const soft = (theme: Theme) => (isDark(theme) ? alpha(floowColors.white, 0.08) : '#F1F3EE');

export const Filters = styled(Card)(({ theme }) => ({
  marginBottom: rem(22),
  padding: `${rem(10)} ${rem(16)} ${rem(4)}`,
  [theme.breakpoints.down('sm')]: { marginBottom: rem(16), padding: `${rem(6)} ${rem(10)} 0` },
}));

export const Picks = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  gap: rem(18),
  minWidth: 0,
  [theme.breakpoints.down('sm')]: { gap: rem(10), '& .value': { maxWidth: rem(104) } },
}));

export const Day = styled('section')({ '& + &': { marginTop: rem(26) } });

export const DayHead = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  gap: rem(9),
  marginBottom: rem(10),
  color: muted(theme),
  fontSize: rem(15.5),
  fontWeight: Bold._500,
  '& h3': { margin: 0, color: theme.palette.text.primary, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.012em' },
  '& > .hours': { marginLeft: 'auto' },
}));

export const List = styled('ol')(({ theme }) => ({
  margin: 0,
  padding: `${rem(20)} ${rem(22)}`,
  listStyle: 'none',
  [theme.breakpoints.down('sm')]: { padding: rem(16) },
}));

export const Entry = styled('li')(({ theme }) => ({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: `${rem(38)} minmax(0, 1fr) minmax(0, ${rem(230)}) auto`,
  gap: rem(14),
  paddingBottom: rem(24),
  color: theme.palette.text.primary,
  fontSize: rem(16),
  lineHeight: 1.45,
  fontWeight: Bold._500,
  '&:last-of-type': { paddingBottom: 0 },
  // The line that joins one entry to the next
  '&:not(:last-of-type)::before': {
    content: '""',
    position: 'absolute',
    left: rem(18),
    top: rem(38),
    bottom: 0,
    width: 2,
    backgroundColor: theme.palette.divider,
  },
  '& b': { fontWeight: Bold._700 },
  '& .where, & time': { paddingTop: rem(7), color: muted(theme), fontSize: rem(15) },
  '& .where': { overflowWrap: 'anywhere' },
  '& time': { fontVariantNumeric: 'tabular-nums' },
  // Phone: the step and time go under what happened
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: `${rem(38)} auto minmax(0, 1fr)`,
    columnGap: rem(12),
    rowGap: 0,
    '& .what': { gridColumn: '2 / -1' },
    '& time': { gridColumn: 2, gridRow: 2, paddingTop: rem(4) },
    '& .where': { gridColumn: 3, gridRow: 2, paddingTop: rem(4) },
  },
}));

export const Who = styled('span', { shouldForwardProp: (p) => p !== '$icon' })<{ $icon?: 'done' | 'late' }>(({ theme, $icon }) => ({
  position: 'relative',
  zIndex: 1,
  width: rem(38),
  height: rem(38),
  '& > span:first-of-type': { width: rem(38), height: rem(38), fontSize: rem(15), borderWidth: 0 },
  '& > .badge': {
    position: 'absolute',
    right: rem(-5),
    bottom: rem(-5),
    display: 'grid',
    placeItems: 'center',
    width: rem(21),
    height: rem(21),
    boxSizing: 'border-box',
    borderRadius: '50%',
    border: `2px solid ${theme.palette.colors.white}`,
    backgroundColor: $icon === 'done' ? floowColors.brand.lime : isDark(theme) ? '#3A414A' : '#E7EAE3',
    color: $icon === 'done' ? floowColors.brand.ink : theme.palette.text.primary,
    '& svg': { fontSize: rem(12) },
  },
  '& > .late': {
    display: 'grid',
    placeItems: 'center',
    borderRadius: '50%',
    backgroundColor: isDark(theme) ? '#46302F' : '#FDE8E6',
    color: red(theme),
    '& svg': { fontSize: rem(21) },
  },
}));

export const What = styled(Box, { shouldForwardProp: (p) => p !== '$late' })<{ $late: boolean }>(({ theme, $late }) => ({
  minWidth: 0,
  paddingTop: rem(7),
  overflowWrap: 'anywhere',
  ...($late && { color: red(theme), fontWeight: Bold._700 }),
  '& > small': { display: 'block', color: muted(theme), fontSize: rem(15), lineHeight: 1.45 },
}));

export const Quote = styled('p')(({ theme }) => ({
  width: 'fit-content',
  maxWidth: '100%',
  boxSizing: 'border-box',
  margin: `${rem(6)} 0 0`,
  padding: `${rem(9)} ${rem(14)}`,
  borderRadius: rem(12),
  backgroundColor: soft(theme),
  // A long message is read in full under Messages
  display: '-webkit-box',
  WebkitLineClamp: 4,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}));

export const Thumb = styled(ButtonBase)(({ theme }) => ({
  display: 'block',
  width: rem(200),
  maxWidth: '100%',
  aspectRatio: '3 / 2',
  marginTop: rem(8),
  borderRadius: rem(12),
  overflow: 'hidden',
  backgroundColor: soft(theme),
  color: muted(theme),
  fontFamily: 'inherit',
  fontSize: rem(14),
  '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const FileButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  width: 'fit-content',
  maxWidth: '100%',
  minHeight: rem(44),
  marginTop: rem(6),
  padding: `0 ${rem(14)}`,
  gap: rem(9),
  borderRadius: rem(12),
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  textAlign: 'left',
  '& svg': { flex: 'none', fontSize: rem(20) },
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.1) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
