import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card, muted } from '../JobOverview/JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const focus = (theme: Theme, offset = 2) => ({
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: offset },
});

export const Head = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(12),
  marginBottom: rem(16),
  '& h2': { margin: 0, color: theme.palette.text.primary, fontSize: rem(24), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.022em' },
  [theme.breakpoints.down('sm')]: { marginBottom: rem(12), '& h2': { fontSize: rem(21) } },
}));

export const Layout = styled(Box, { shouldForwardProp: (p) => p !== '$aside' })<{ $aside: boolean }>(({ theme, $aside }) => ({
  display: 'grid',
  gridTemplateColumns: $aside ? 'minmax(0, 1fr) 330px' : 'minmax(0, 1fr)',
  alignItems: 'start',
  gap: rem(26),
  [theme.breakpoints.down('lg')]: { gridTemplateColumns: $aside ? 'minmax(0, 1fr) 290px' : 'minmax(0, 1fr)', gap: rem(20) },
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

// ── The total ────────────────────────────────────────────────────────────────

export const Hero = styled('section')(({ theme }) => ({
  padding: rem(26),
  borderRadius: rem(20),
  backgroundColor: isDark(theme) ? '#20252C' : INK,
  color: floowColors.white,
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,.09), 0 24px 44px -26px rgba(20,23,28,.6)',
  [theme.breakpoints.down('sm')]: { padding: rem(20) },
}));

export const HeroTop = styled(Box)({ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: `${rem(4)} ${rem(16)}`, color: '#B7BDC4', fontSize: rem(15), lineHeight: 1.45, fontWeight: Bold._500, '& strong': { color: floowColors.white, fontWeight: Bold._600 } });

export const Big = styled('div')(({ theme }) => ({
  color: floowColors.white,
  fontSize: rem(50),
  lineHeight: 1.08,
  fontWeight: Bold._700,
  letterSpacing: '-0.045em',
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
  [theme.breakpoints.down('sm')]: { fontSize: rem(40) },
}));

export const Meter = styled(Box)({ display: 'flex', gap: rem(3), height: rem(9), margin: `${rem(20)} 0 ${rem(16)}` });
export const MeterPart = styled('span', { shouldForwardProp: (p) => p !== '$color' && p !== '$size' })<{ $color: string; $size: number }>(({ $color, $size }) => ({
  flex: `${$size} 1 0`,
  minWidth: rem(4),
  borderRadius: rem(4),
  backgroundColor: $color,
  transition: 'flex .4s cubic-bezier(.2,.8,.2,1)',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
}));

export const Legend = styled('dl')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: `${rem(12)} ${rem(32)}`,
  margin: 0,
  '& dt': { display: 'flex', alignItems: 'center', gap: rem(8), color: '#B7BDC4', fontSize: rem(14.5), fontWeight: Bold._500 },
  '& dt span': { flex: 'none', width: rem(9), height: rem(9), borderRadius: rem(3) },
  '& dd': { margin: `${rem(3)} 0 0`, fontSize: rem(19), fontWeight: Bold._700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' },
  [theme.breakpoints.down('sm')]: {
    display: 'grid',
    gap: rem(9),
    '& > div': { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    '& dd': { margin: 0, fontSize: rem(16) },
  },
}));

// ── Items ────────────────────────────────────────────────────────────────────

export const Group = styled('section')({ marginTop: rem(28) });

export const GroupHead = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(46),
  marginBottom: rem(10),
  '& > div': { flex: 1, minWidth: 0 },
  '& h3': { margin: 0, color: theme.palette.text.primary, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.012em' },
  '& p': { margin: 0, color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._500 },
  '& button': { flex: 'none' },
}));

export const Item = styled(Box)(({ theme }) => ({ '& + &': { borderTop: `1px solid ${theme.palette.divider}` } }));

export const ItemButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  minHeight: rem(66),
  padding: `${rem(11)} ${rem(16)} ${rem(11)} ${rem(22)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.025) },
  '& > .about': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(16.5), lineHeight: 1.3, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(14.5), lineHeight: 1.35, fontWeight: Bold._500, fontVariantNumeric: 'tabular-nums' },
  '& > .sum': { flex: 'none', fontSize: rem(17), fontWeight: Bold._700, letterSpacing: '-0.015em', fontVariantNumeric: 'tabular-nums' },
  ...focus(theme, -2),
  [theme.breakpoints.down('sm')]: { padding: `${rem(11)} ${rem(12)} ${rem(11)} ${rem(16)}` },
}));

export const ItemMore = styled(Box)(({ theme }) => ({ padding: `0 ${rem(22)} ${rem(18)}`, [theme.breakpoints.down('sm')]: { padding: `0 ${rem(16)} ${rem(16)}` } }));

export const Facts = styled('dl')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: `${rem(6)} ${rem(20)}`,
  margin: `0 0 ${rem(14)}`,
  fontSize: rem(15),
  lineHeight: 1.45,
  '& dt': { color: muted(theme), fontWeight: Bold._500 },
  '& dd': { margin: 0, color: theme.palette.text.primary, fontWeight: Bold._600, overflowWrap: 'anywhere' },
}));

// ── PDFs ─────────────────────────────────────────────────────────────────────

export const Papers = styled(Card)(({ theme }) => ({
  padding: `${rem(20)} ${rem(20)} ${rem(12)}`,
  '& h3': { margin: `0 0 ${rem(8)}`, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.012em' },
  '& > p': { margin: `0 0 ${rem(12)}`, color: muted(theme), fontSize: rem(15), lineHeight: 1.45 },
}));

export const Paper = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(12),
  width: `calc(100% + ${rem(16)})`,
  margin: `0 ${rem(-8)}`,
  minHeight: rem(72),
  padding: rem(8),
  borderRadius: rem(12),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.04) },
  '& > .text': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._600 },
  '& small': { display: 'block', color: muted(theme), fontSize: rem(14), lineHeight: 1.4, fontWeight: Bold._500 },
  '& > svg': { flex: 'none', color: muted(theme), fontSize: rem(20) },
  ...focus(theme, -1),
}));

export const PaperIcon = styled('span', { shouldForwardProp: (p) => p !== '$invoice' })<{ $invoice: boolean }>(({ theme, $invoice }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  width: rem(40),
  height: rem(46),
  borderRadius: rem(9),
  backgroundColor: $invoice ? INK : alpha(LIME, isDark(theme) ? 0.18 : 0.22),
  color: $invoice || isDark(theme) ? LIME : floowColors.brand.limeText,
  '& svg': { fontSize: rem(21) },
}));

// ── Panels ───────────────────────────────────────────────────────────────────

export const Form = styled('form')({ display: 'grid', gap: rem(18), gridTemplateColumns: 'minmax(0, 1fr)' });
export const Three = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: rem(14),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
}));

export const Suggestion = styled('li')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(54),
  padding: `${rem(8)} ${rem(16)}`,
  cursor: 'pointer',
  fontSize: rem(15.5),
  '&.Mui-focused, &:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.06) },
  '& > span': { flex: 1, minWidth: 0, fontWeight: Bold._600 },
  '& small': { display: 'block', color: muted(theme), fontSize: rem(14), fontWeight: Bold._500 },
}));

export const Note = styled('p')(({ theme }) => ({ margin: 0, color: muted(theme), fontSize: rem(15), lineHeight: 1.45, fontWeight: Bold._500 }));
export const Warning = styled('p')(({ theme }) => ({
  margin: 0,
  padding: `${rem(11)} ${rem(14)}`,
  borderRadius: rem(12),
  backgroundColor: isDark(theme) ? 'rgba(246,197,107,.16)' : '#FDF0D5',
  color: isDark(theme) ? '#F6C56B' : '#7A4300',
  fontSize: rem(15),
  lineHeight: 1.45,
  fontWeight: Bold._500,
}));
export const Problem = styled('p')(({ theme }) => ({ margin: 0, color: isDark(theme) ? '#FF9A8F' : '#B42318', fontSize: rem(15), lineHeight: 1.4, fontWeight: Bold._600 }));

export const Pick = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  minHeight: rem(62),
  padding: `${rem(10)} ${rem(18)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  textAlign: 'left',
  '& + &': { borderTop: `1px solid ${theme.palette.divider}` },
  '& > .name': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
  '& > .sum': { flex: 'none', fontVariantNumeric: 'tabular-nums' },
  '& > .box': {
    flex: 'none',
    display: 'grid',
    placeItems: 'center',
    width: rem(26),
    height: rem(26),
    boxSizing: 'border-box',
    borderRadius: rem(8),
    border: `1.5px solid ${alpha(theme.palette.text.primary, 0.35)}`,
    color: LIME,
  },
  '&[aria-checked=true] > .box': { backgroundColor: INK, borderColor: isDark(theme) ? LIME : INK },
  ...focus(theme, -2),
}));

export const Choices = styled(Box)({ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '1fr', gap: rem(8) });
export const Choice = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(8)}`,
  borderRadius: rem(12),
  backgroundColor: $on ? (isDark(theme) ? LIME : INK) : theme.palette.colors.white,
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  boxShadow: $on ? 'none' : `0 0 0 1px ${alpha(theme.palette.text.primary, 0.16)}`,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  ...focus(theme),
}));

export const Sum = styled(Box)(({ theme }) => ({
  padding: `${rem(18)} ${rem(20)}`,
  borderRadius: rem(18),
  backgroundColor: isDark(theme) ? '#20252C' : INK,
  color: floowColors.white,
  '& > div': { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: rem(12), padding: `${rem(2)} 0`, color: '#B7BDC4', fontSize: rem(15), fontWeight: Bold._500, fontVariantNumeric: 'tabular-nums' },
  '& > .total': { marginTop: rem(6), color: floowColors.white, fontSize: rem(16), fontWeight: Bold._600, '& strong': { fontSize: rem(30), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.035em' } },
  '& > button': { width: '100%', minHeight: rem(52), marginTop: rem(14), fontSize: rem(16.5) },
  '& > button:focus-visible': { outlineColor: LIME },
}));
