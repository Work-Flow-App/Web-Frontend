import { alpha, styled, type Theme } from '@mui/material/styles';
import { Box, ButtonBase } from '@mui/material';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import GoogleMap from '../../../../components/UI/GoogleMap/GoogleMap';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card } from '../JobOverview/JobOverview.styles';
import { Field } from '../../../../components/UI/PageParts/PageParts.styles';
import { muted } from '../../../../theme/styleHelpers';

const { lime: LIME, ink: INK } = floowColors.brand;
const ON_INK = '#B9C0C6';
const line = (theme: Theme) => `1px solid ${theme.palette.divider}`;

/** Groups in a side panel, one under the other */
export const Groups = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(28) });

/** The white card the rows sit in */
export const Rows = styled(Card)(({ theme }) => ({
  padding: `${rem(4)} ${rem(20)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(4)} ${rem(16)}` },
}));

export const Act = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  minHeight: rem(40),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(10),
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(14),
  fontWeight: Bold._600,
  whiteSpace: 'nowrap',
  transition: 'background-color .14s',
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.11) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
  '&.Mui-disabled': { opacity: 0.5 },
}));

export const CopyButton = styled(ButtonBase)(({ theme }) => ({
  width: rem(40),
  height: rem(40),
  borderRadius: rem(10),
  color: muted(theme),
  '& svg': { fontSize: rem(18) },
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.06) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
}));

// ── Changing a value ─────────────────────────────────────────────────────────

export const Choice = styled(Field)({ cursor: 'pointer' }).withComponent('select');

export const Hint = styled('p', { shouldForwardProp: (p) => p !== '$error' })<{ $error?: boolean }>(({ theme, $error }) => ({
  margin: 0,
  color: $error ? theme.palette.error.main : muted(theme),
  fontSize: rem(14),
  lineHeight: 1.45,
  fontWeight: $error ? Bold._600 : Bold._500,
}));

// ── Finding or adding a customer or client ───────────────────────────────────

// ── Where the job is ─────────────────────────────────────────────────────────

export const Map = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: rem(272),
  backgroundColor: theme.palette.mode === 'dark' ? '#2A2F36' : '#E9EFE1',
  '& > span': { position: 'absolute', inset: 0 },
  '& > .pin': { display: 'grid', placeItems: 'center', color: INK, opacity: 0.55 },
  // Keeps the pin clear of the address below it
  '& > .map': { bottom: rem(36), pointerEvents: 'none' },
  [theme.breakpoints.down('sm')]: { height: rem(220) },
}));

export const Where = styled('section', { shouldForwardProp: (p) => p !== '$onMap' })<{ $onMap: boolean }>(({ theme, $onMap }) => ({
  position: 'relative',
  zIndex: 1,
  margin: $onMap ? `${rem(-54)} ${rem(22)} 0` : 0,
  padding: $onMap ? `${rem(22)} ${rem(26)}` : `${rem(28)} ${rem(30)} ${rem(28)}`,
  borderRadius: $onMap ? rem(22) : 0,
  backgroundColor: theme.palette.mode === 'dark' ? '#20252C' : INK,
  color: floowColors.white,
  '& h2': { margin: 0, fontSize: rem(30), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.033em', overflowWrap: 'anywhere' },
  '& > p, & > div > div > p': { margin: `${rem(4)} 0 0`, color: ON_INK, fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._500 },
  [theme.breakpoints.down('sm')]: {
    margin: $onMap ? `${rem(-54)} ${rem(14)} 0` : 0,
    padding: $onMap ? rem(18) : `${rem(22)} ${rem(20)} ${rem(24)}`,
    '& h2': { fontSize: rem(26) },
  },
}));

export const JobNumber = styled('p')({ '&&': { margin: `0 ${rem(60)} ${rem(22)} 0`, color: floowColors.white, fontWeight: Bold._700 } });

export const Place = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  '& > :first-of-type': { flex: 1, minWidth: 0 },
  '&& > :last-child': { marginTop: 0 },
  [theme.breakpoints.down('sm')]: { display: 'grid', gap: rem(16) },
}));

export const DarkRound = styled(ButtonBase)({
  flex: 'none',
  width: rem(46),
  height: rem(46),
  borderRadius: '50%',
  backgroundColor: 'rgba(255,255,255,.12)',
  color: floowColors.white,
  '&:hover': { backgroundColor: 'rgba(255,255,255,.2)' },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
  '& svg': { fontSize: rem(20) },
});

export const AskAddress = styled(ButtonBase)({
  justifyContent: 'flex-start',
  gap: rem(10),
  width: '100%',
  minHeight: rem(54),
  marginTop: rem(18),
  padding: `0 ${rem(16)}`,
  borderRadius: rem(14),
  backgroundColor: floowColors.white,
  color: '#5A6165',
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._500,
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
});

export const PickPlace = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(14),
  // The map and its search are made for a light surface
  '& > div': { padding: rem(14), borderRadius: rem(18), backgroundColor: theme.palette.background.default, color: theme.palette.text.primary },
}));

// ── Who it's for ─────────────────────────────────────────────────────────────

export const Body = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(28),
  padding: `${rem(32)} ${rem(30)} ${rem(36)}`,
  '& h3': { margin: 0, fontSize: rem(18), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.015em' },
  [theme.breakpoints.down('sm')]: { gap: rem(24), padding: `${rem(26)} ${rem(20)} ${rem(36)}` },
}));

export const People = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(12) });

export const Person = styled('section', { shouldForwardProp: (p) => p !== '$wide' })<{ $wide?: boolean }>(({ theme, $wide }) => ({
  minWidth: 0,
  ...($wide && {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: rem(12),
    padding: rem(18),
    borderRadius: rem(20),
    border: `1px solid ${alpha(theme.palette.text.primary, 0.3)}`,
  }),
}));

export const Small = styled('p')(({ theme }) => ({ margin: 0, color: muted(theme), fontSize: rem(15), lineHeight: 1.4, fontWeight: Bold._500 }));

export const Acts = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginTop: rem(14) });

export const BigLink = styled('a', { shouldForwardProp: (p) => p !== '$lime' })<{ $lime?: boolean }>(({ theme, $lime }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(8),
  height: rem(46),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(13),
  backgroundColor: $lime || theme.palette.mode === 'dark' ? LIME : INK,
  color: $lime || theme.palette.mode === 'dark' ? INK : floowColors.white,
  fontSize: rem(15),
  fontWeight: Bold._700,
  textDecoration: 'none',
  '&:hover': { opacity: 0.9 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
  '& svg': { fontSize: rem(20) },
}));

export const PersonForm = styled('form')({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(14) });

export const FormHead = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(12), '& > h3': { flex: 1, minWidth: 0 } });

export const Pair = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(14),
  alignItems: 'start',
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

export const PickedAddress = styled(Field)({ minHeight: rem(48), height: 'auto', padding: `${rem(10)} ${rem(13)}`, textAlign: 'left', cursor: 'pointer' }).withComponent(
  'button'
);

export const Found = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(66),
  '& + &': { borderTop: line(theme) },
  '& > div': { flex: 1, minWidth: 0 },
  '& strong': { fontSize: rem(16), fontWeight: Bold._600, overflowWrap: 'anywhere' },
}));

// ── The facts ────────────────────────────────────────────────────────────────

export const Part = styled('section')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  justifyItems: 'start',
  gap: rem(18),
  paddingTop: rem(28),
  borderTop: line(theme),
  [theme.breakpoints.down('sm')]: { paddingTop: rem(22) },
}));

export const PartHead = styled(Box)({ display: 'grid', gap: rem(2) });

const written = (theme: Theme) =>
  ({
    display: 'block',
    minWidth: 0,
    color: theme.palette.text.primary,
    fontFamily: 'inherit',
    textAlign: 'left',
    overflowWrap: 'anywhere',
    '& small': { display: 'block', marginBottom: rem(4), color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._500, letterSpacing: 0 },
  }) as const;

const tappable = (theme: Theme) =>
  ({
    ...written(theme),
    margin: `${rem(-8)} ${rem(-10)}`,
    padding: `${rem(8)} ${rem(10)}`,
    borderRadius: rem(12),
    transition: 'background-color .14s',
    '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.05) },
    '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
  }) as const;

export const Story = styled(ButtonBase)(({ theme }) => ({
  ...tappable(theme),
  fontSize: rem(19.5),
  lineHeight: 1.45,
  fontWeight: Bold._600,
  letterSpacing: '-0.012em',
  whiteSpace: 'pre-wrap',
  [theme.breakpoints.down('sm')]: { fontSize: rem(18) },
}));

export const Facts = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  alignItems: 'start',
  gap: `${rem(24)} ${rem(22)}`,
  width: '100%',
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
}));

type FactSize = { $size: 'large' | 'medium' | 'wide' };
const factText = ({ $size }: FactSize) =>
  ({
    fontSize: rem({ large: 22, medium: 18, wide: 17 }[$size]),
    lineHeight: 1.3,
    fontWeight: Bold._700,
    letterSpacing: $size === 'large' ? '-0.025em' : '-0.012em',
    ...($size === 'wide' && { gridColumn: 'span 2' }),
  }) as const;

export const Fact = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$size' })<FactSize>(({ theme, $size }) => ({
  ...tappable(theme),
  ...factText({ $size }),
}));

/** A fact that can't be changed, such as when the job was made */
export const StillFact = styled('div', { shouldForwardProp: (p) => p !== '$size' })<FactSize>(({ theme, $size }) => ({
  ...written(theme),
  ...factText({ $size }),
}));

export const AddThis = styled('span', { shouldForwardProp: (p) => p !== '$needed' })<{ $needed: boolean }>(({ theme, $needed }) => {
  const dark = theme.palette.mode === 'dark';
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: rem(4),
    marginLeft: rem(-3),
    color: $needed ? (dark ? '#F6C56B' : '#8A4B00') : dark ? LIME : floowColors.brand.limeText,
    fontSize: rem(16),
    lineHeight: 1.45,
    fontWeight: Bold._600,
    letterSpacing: 0,
    '& svg': { fontSize: rem(20) },
  };
});

export const FactForm = styled('form')({
  gridColumn: '1 / -1',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(10),
  width: '100%',
  '& > strong': { fontSize: rem(16), fontWeight: Bold._600 },
});

export const Needed = styled(Box)(({ theme }) => {
  const dark = theme.palette.mode === 'dark';
  return {
    display: 'flex',
    alignItems: 'center',
    gap: rem(14),
    width: '100%',
    boxSizing: 'border-box',
    padding: `${rem(12)} ${rem(12)} ${rem(12)} ${rem(20)}`,
    borderRadius: rem(17),
    backgroundColor: dark ? 'rgba(246,197,107,.14)' : '#FDF0D5',
    color: dark ? '#F0D6A6' : '#5F3400',
    fontSize: rem(15),
    lineHeight: 1.4,
    fontWeight: Bold._500,
    '& > div': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
    '& strong': { display: 'block', color: dark ? '#F6C56B' : '#4A2900', fontSize: rem(16.5), fontWeight: Bold._700 },
  };
});

// ── Choosing an address ──────────────────────────────────────────────────────

export const MapEdit = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(12),
  '& > button': { justifySelf: 'start' },
  '& .MuiAutocomplete-root .MuiOutlinedInput-root': {
    height: rem(48),
    fontSize: rem(16),
    borderRadius: rem(12),
    backgroundColor: theme.palette.colors.white,
    padding: `${rem(2)} ${rem(9)}`,
    '& input': { padding: '0 !important' },
  },
}));

export const StyledGoogleMap = styled(GoogleMap)(() => ({
  height: '100% !important',
  // Smaller map buttons, so they don't crowd a map this size
  '& .gm-style-mtc': { transform: 'scale(0.65) !important', transformOrigin: 'top left !important' },
  '& .gm-style > div > .gmnoprint:has(.gm-svpc), & .gm-style > div > .gmnoprint:has(.gm-fullscreen-control)': {
    transform: 'scale(0.65) !important',
    transformOrigin: 'top right !important',
  },
  '& .gm-svpc': { display: 'none !important' },
  '& .gm-style > div > .gmnoprint:has(.gm-bundled-control), & .gm-bundled-control': {
    transform: 'scale(0.65) !important',
    transformOrigin: 'bottom right !important',
  },
}));
