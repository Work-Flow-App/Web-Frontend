import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card, muted } from '../JobOverview/JobOverview.styles';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const line = (theme: Theme) => `1px solid ${theme.palette.divider}`;
const inset = (theme: Theme) => ({
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
});

export const HOUR = 54;
const GUTTER = 66;

export const Head = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  marginBottom: rem(14),
  '& > div': { flex: 1, minWidth: 0 },
  [theme.breakpoints.down('sm')]: { flexWrap: 'wrap', gap: rem(12), '& > div': { flex: '1 1 100%' }, '& > button': { width: '100%' } },
}));

export const Total = styled('h2')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: rem(28),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  [theme.breakpoints.down('sm')]: { fontSize: rem(24) },
}));

export const Sub = styled('p')(({ theme }) => ({ margin: `${rem(2)} 0 0`, color: muted(theme), fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._500 }));

export const Steps = styled(Card)(({ theme }) => ({
  marginBottom: rem(16),
  padding: `${rem(10)} ${rem(16)} ${rem(4)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(6)} ${rem(10)} 0` },
}));

export const Bar = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  marginBottom: rem(12),
  '& > h3': { margin: 0, color: theme.palette.text.primary, fontSize: rem(16), fontWeight: Bold._700 },
}));

export const Arrow = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(44),
  height: rem(44),
  borderRadius: rem(12),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.1)}`,
  '&:hover': { boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.28)}` },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

// ── Calendar ─────────────────────────────────────────────────────────────────

export const Days = styled(Box, { shouldForwardProp: (p) => p !== '$days' })<{ $days: number }>(({ $days }) => ({
  display: 'grid',
  gridTemplateColumns: `${rem(GUTTER)} repeat(${$days}, minmax(0, 1fr))`,
}));

export const DayHead = styled(Box, { shouldForwardProp: (p) => p !== '$today' })<{ $today: boolean }>(({ theme, $today }) => ({
  minWidth: 0,
  padding: `${rem(13)} ${rem(12)}`,
  borderLeft: line(theme),
  borderTop: `3px solid ${$today ? floowColors.brand.lime : 'transparent'}`,
  color: muted(theme),
  fontSize: rem(15),
  lineHeight: 1.45,
  '& b': { color: theme.palette.text.primary, fontSize: rem(16), fontWeight: Bold._700 },
  '& .hours': { display: 'block', fontSize: rem(14.5), fontWeight: Bold._600 },
  '& .some': { color: theme.palette.text.primary },
  [theme.breakpoints.down('md')]: { padding: `${rem(10)} ${rem(8)}` },
}));

export const Grid = styled(Days)(({ theme }) => ({ borderTop: line(theme), padding: `${rem(12)} 0 ${rem(10)}` }));

export const HourLabel = styled('span')(({ theme }) => ({
  position: 'absolute',
  right: rem(12),
  transform: 'translateY(-50%)',
  color: muted(theme),
  fontSize: rem(13.5),
  fontVariantNumeric: 'tabular-nums',
}));

export const DayColumn = styled(Box)(({ theme }) => ({
  position: 'relative',
  minWidth: 0,
  borderLeft: line(theme),
  // An hour line every HOUR pixels
  backgroundImage: `linear-gradient(${alpha(theme.palette.text.primary, 0.07)} 1px, transparent 1px)`,
  backgroundSize: `100% ${rem(HOUR)}`,
}));

/** Hours without times can't be placed on the calendar, so they sit above it */
export const Loose = styled(Days)(({ theme }) => ({
  borderTop: line(theme),
  '& > .label': { padding: `${rem(12)} ${rem(8)} 0 0`, textAlign: 'right', color: muted(theme), fontSize: rem(13), lineHeight: 1.25 },
  '& > div': { minWidth: 0, display: 'grid', alignContent: 'start', gap: rem(4), padding: rem(6), borderLeft: line(theme) },
}));

export const Visit = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$color' && p !== '$on' })<{ $color: string; $on: boolean }>(({ theme, $color, $on }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  minWidth: 0,
  minHeight: rem(28),
  padding: `${rem(5)} ${rem(9)}`,
  borderRadius: rem(9),
  overflow: 'hidden',
  backgroundColor: $color,
  color: floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(14.5),
  lineHeight: 1.3,
  fontWeight: Bold._500,
  textAlign: 'left',
  boxShadow: `0 0 0 1.5px ${theme.palette.colors.white}${$on ? `, 0 0 0 4px ${floowColors.brand.lime}` : ''}`,
  ...($on && { zIndex: 2 }),
  '& > span, & > b': { maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& > b': { fontWeight: Bold._700 },
  '&:hover': { filter: 'brightness(1.1)' },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3, zIndex: 3 },
  [theme.breakpoints.down('md')]: { padding: `${rem(4)} ${rem(6)}`, fontSize: rem(13.5) },
}));

export const PlacedVisit = styled(Visit)({ position: 'absolute' });

export const Nothing = styled(Box)(({ theme }) => ({
  display: 'grid',
  justifyItems: 'center',
  gap: rem(6),
  padding: `${rem(44)} ${rem(22)}`,
  textAlign: 'center',
  color: muted(theme),
  fontSize: rem(15.5),
  '& strong': { color: theme.palette.text.primary, fontSize: rem(18) },
  '& button': { marginTop: rem(10) },
}));

// ── One visit ────────────────────────────────────────────────────────────────

export const Chosen = styled(Card)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: rem(14),
  // Stays in sight, as the calendar can be taller than the screen
  position: 'sticky',
  bottom: rem(16),
  zIndex: 4,
  marginTop: rem(14),
  padding: `${rem(18)} ${rem(20)}`,
  '& > .face > span': { width: rem(38), height: rem(38), fontSize: rem(15), borderWidth: 0 },
  '& > .about': { flex: 1, minWidth: 0, color: theme.palette.text.primary, fontSize: rem(16), lineHeight: 1.45 },
  '& > .long': { flex: 'none', alignSelf: 'center', fontSize: rem(21), fontWeight: Bold._700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' },
  '& > .do': { flex: 'none', alignSelf: 'center', display: 'flex', gap: rem(8) },
  // The delete question takes its own line
  '&[data-asking=true]': { flexWrap: 'wrap', '& > [role=alertdialog]': { flex: '1 1 100%' } },
}));

export const VisitTitle = styled('strong')({ display: 'block', fontSize: rem(16.5), fontWeight: Bold._700 });
export const VisitWhen = styled('span')(({ theme }) => ({ display: 'block', color: muted(theme), fontSize: rem(15) }));
export const VisitText = styled('p')({ margin: `${rem(4)} 0 0`, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' });

// ── Phone: a list by day ─────────────────────────────────────────────────────

export const DayCard = styled(Card)({ '& + &': { marginTop: rem(12) } });

export const DayCardHead = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  padding: `${rem(13)} ${rem(16)}`,
  fontSize: rem(16),
  fontWeight: Bold._700,
  '& span': { color: muted(theme), fontWeight: Bold._600 },
}));

export const RowButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ theme, $color }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  gap: rem(12),
  width: '100%',
  minHeight: rem(64),
  padding: `${rem(12)} ${rem(16)}`,
  borderTop: line(theme),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  lineHeight: 1.4,
  textAlign: 'left',
  '&::before': { content: '""', flex: 'none', alignSelf: 'stretch', width: rem(5), borderRadius: rem(3), backgroundColor: $color },
  '& > .about': { flex: 1, minWidth: 0 },
  '& > .long': { flex: 'none', fontWeight: Bold._700, fontVariantNumeric: 'tabular-nums' },
  ...inset(theme),
}));

export const RowMore = styled(Box)({ padding: `0 ${rem(16)} ${rem(16)} ${rem(33)}`, display: 'grid', gap: rem(12), fontSize: rem(15.5) });

// ── Form ─────────────────────────────────────────────────────────────────────

export const Form = styled('form')({ display: 'grid', gap: rem(20) });

export const Times = styled(Box)({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: rem(14) });

export const FormFoot = styled(Box)(({ theme }) => ({
  color: muted(theme),
  fontSize: rem(15),
  lineHeight: 1.45,
  '& strong': { display: 'block', color: theme.palette.text.primary, fontSize: rem(22), letterSpacing: '-0.02em' },
  '& [role=alert]': { color: isDark(theme) ? '#FF9A8F' : '#B42318', fontWeight: Bold._600 },
}));
