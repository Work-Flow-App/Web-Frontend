import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import type { Light } from './lights';

const { lime: LIME, ink: INK } = floowColors.brand;
const RED = '#C93A2B';
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const hairline = (theme: Theme) => `inset 0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.14)}`;
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const appear = keyframes`from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; }`;

/** The colours stay the same in dark mode: they are the point of the page. */
const LIGHTS: Record<Light, { back: string; front: string }> = {
  look: { back: RED, front: floowColors.white },
  wait: { back: '#FFC933', front: INK },
  done: { back: LIME, front: INK },
};
/** Red with nothing in it is good news, so it stops being red. */
const lightColors = (theme: Theme, light: Light, empty: boolean) =>
  light === 'look' && empty
    ? { backgroundColor: isDark(theme) ? '#2A3038' : '#E6E9E2', color: theme.palette.text.primary }
    : { backgroundColor: LIGHTS[light].back, color: LIGHTS[light].front };

// ── Page ─────────────────────────────────────────────────────────────────────

export const Page = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(1320),
  margin: '0 auto',
  boxSizing: 'border-box',
  padding: `${rem(20)} ${rem(16)} ${rem(32)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(8)} ${rem(24)}` },
}));

export const Head = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  marginBottom: rem(20),
  '& h1': { flex: 1, margin: 0, color: theme.palette.text.primary, fontSize: rem(38), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  [theme.breakpoints.down('sm')]: { marginBottom: rem(14), '& h1': { fontSize: rem(32) } },
}));

export const Lights = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: rem(14),
  minHeight: rem(520),
  marginBottom: rem(14),
  [theme.breakpoints.down('md')]: { flexDirection: 'column', gap: rem(10), minHeight: 0, marginBottom: rem(10) },
}));

// ── One colour ───────────────────────────────────────────────────────────────

interface PanelProps {
  $light: Light;
  $open: boolean;
  $empty: boolean;
}
export const Panel = styled('section', { shouldForwardProp: (p) => !String(p).startsWith('$') })<PanelProps>(({ theme, $light, $open, $empty }) => ({
  display: 'flex',
  flexDirection: 'column',
  flex: `${$open ? 2.9 : 1} 1 0`,
  minWidth: 0,
  overflow: 'hidden',
  borderRadius: rem(34),
  transition: 'flex-grow .45s cubic-bezier(.3,.9,.3,1), background-color .3s',
  ...lightColors(theme, $light, $empty),
  ...calm,
  [theme.breakpoints.down('md')]: { flex: 'none', borderRadius: rem(28) },
}));

export const PanelButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ theme, $open }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  flex: $open ? 'none' : 1,
  width: '100%',
  padding: $open ? `${rem(24)} ${rem(28)} ${rem(4)}` : `${rem(24)} ${rem(26)}`,
  borderRadius: 'inherit',
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'left',
  '& .count': { fontSize: $open ? rem(96) : rem(124), lineHeight: 0.95, fontWeight: Bold._700, letterSpacing: '-0.07em', fontVariantNumeric: 'tabular-nums' },
  '& .name': { display: 'block', marginTop: rem(12), fontSize: rem(28), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  '& .hint': { display: 'block', marginTop: rem(5), fontSize: rem(16), lineHeight: 1.35, fontWeight: Bold._600 },
  '&:focus-visible': { outline: '3px solid currentColor', outlineOffset: rem(-9) },
  [theme.breakpoints.down('lg')]: { '& .count': { fontSize: $open ? rem(80) : rem(92) }, '& .name': { fontSize: rem(24) } },
  [theme.breakpoints.down('md')]: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 'none',
    gap: rem(16),
    padding: `${rem(16)} ${rem(20)}`,
    '& .count': { minWidth: rem(44), fontSize: rem(60) },
    '& .name': { marginTop: 0, fontSize: rem(23) },
    '& .hint': { marginTop: rem(2), fontSize: rem(15) },
  },
}));

export const Inside = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(10),
  padding: `${rem(18)} ${rem(20)} ${rem(20)}`,
  animation: `${appear} .35s ease-out`,
  ...calm,
  [theme.breakpoints.down('md')]: { padding: `0 ${rem(10)} ${rem(10)}` },
}));

export const Nothing = styled('p')({ margin: 0, padding: `${rem(4)} ${rem(8)} ${rem(8)}`, fontSize: rem(19), lineHeight: 1.45, fontWeight: Bold._700, letterSpacing: '-0.02em' });

export const Search = styled(InputBase)(({ theme }) => ({
  minHeight: rem(50),
  padding: `0 ${rem(18)}`,
  gap: rem(10),
  borderRadius: rem(18),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._600,
  '& svg': { color: muted(theme) },
  '&.Mui-focused': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const MoreButton = styled(ButtonBase)({
  minHeight: rem(50),
  borderRadius: rem(18),
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  boxShadow: 'inset 0 0 0 2px currentColor',
  '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: 2 },
});

// ── One form ─────────────────────────────────────────────────────────────────

const paper = (theme: Theme) => ({ borderRadius: rem(22), backgroundColor: theme.palette.colors.white, color: theme.palette.text.primary });

export const Row = styled(Box)(({ theme }) => ({
  ...paper(theme),
  display: 'flex',
  alignItems: 'center',
  gap: rem(10),
  minHeight: rem(80),
  boxSizing: 'border-box',
  paddingRight: rem(16),
  [theme.breakpoints.down('sm')]: { paddingRight: rem(12) },
}));

export const OpenButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  flex: 1,
  minWidth: 0,
  minHeight: rem(80),
  gap: rem(14),
  padding: `${rem(12)} ${rem(6)} ${rem(12)} ${rem(16)}`,
  borderRadius: rem(22),
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover b': { textDecoration: 'underline', textUnderlineOffset: rem(3) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -3 },
}));

export const About = styled('span')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  overflowWrap: 'anywhere',
  '& b': { display: 'block', fontSize: rem(17.5), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.02em' },
  '& small': { display: 'block', marginTop: rem(3), color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._600 },
}));

export const State = styled('span')(({ theme }) => ({ flex: 'none', color: theme.palette.text.primary, fontSize: rem(16), fontWeight: Bold._700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }));

export const Face = styled('span', { shouldForwardProp: (p) => !String(p).startsWith('$') })<{ $bg?: string; $size?: number }>(({ theme, $bg, $size = 48 }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: rem($size),
  height: rem($size),
  boxSizing: 'border-box',
  overflow: 'hidden',
  borderRadius: '50%',
  backgroundColor: $bg,
  border: $bg ? undefined : `2px dashed ${alpha(theme.palette.text.primary, 0.35)}`,
  color: $bg ? floowColors.white : muted(theme),
  fontSize: rem($size * 0.4),
  fontWeight: Bold._700,
  '& img': { width: '100%', height: '100%', objectFit: 'cover' },
}));

const button = (theme: Theme) => ({
  gap: rem(8),
  borderRadius: rem(15),
  fontFamily: 'inherit',
  fontWeight: Bold._700,
  whiteSpace: 'nowrap' as const,
  transition: 'filter .14s, transform .1s',
  '&:active': { transform: 'scale(.98)' },
  '&.Mui-disabled': { opacity: 0.55 },
  '& svg': { fontSize: rem(20) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
});

export const Strong = styled(ButtonBase)(({ theme }) => ({
  ...button(theme),
  minHeight: rem(48),
  padding: `0 ${rem(18)}`,
  backgroundColor: isDark(theme) ? LIME : INK,
  color: isDark(theme) ? INK : floowColors.white,
  fontSize: rem(16),
  '&:hover': { filter: 'brightness(1.15)' },
}));

export const Plain = styled(ButtonBase)(({ theme }) => ({
  ...button(theme),
  minHeight: rem(48),
  padding: `0 ${rem(16)}`,
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontSize: rem(16),
  boxShadow: hairline(theme),
  '&:hover': { boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.4)}` },
})) as typeof ButtonBase;

export const Problem = styled('article')(({ theme }) => ({
  ...paper(theme),
  padding: rem(20),
  borderRadius: rem(26),
  '& header': { display: 'flex', alignItems: 'center', gap: rem(14) },
  '& .actions': { display: 'flex', flexWrap: 'wrap', gap: rem(10), marginTop: rem(16), '& > *': { minHeight: rem(54), flex: '1 1 auto' } },
  '& .note': { margin: `${rem(12)} 0 0`, color: muted(theme), fontSize: rem(14.5), lineHeight: 1.4, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { padding: rem(16) },
}));

export const Said = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: `${rem(16)} 0 0`,
  padding: 0,
  '& li': { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: rem(16), padding: `${rem(8)} 0`, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em', overflowWrap: 'anywhere' },
  '& li b': { flex: 'none', color: isDark(theme) ? '#FF9A8F' : RED },
  [theme.breakpoints.down('sm')]: { '& li': { fontSize: rem(20) } },
}));

export const Answers = styled('dl')(({ theme }) => ({
  margin: `${rem(8)} 0 0`,
  '& div': { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: rem(18), padding: `${rem(10)} 0`, borderTop: `1px solid ${theme.palette.divider}` },
  '& dt': { flex: '0 1 auto', color: muted(theme), fontSize: rem(16), lineHeight: 1.35, fontWeight: Bold._600 },
  // Blue pen on white paper
  '& dd': { flex: '0 1 auto', maxWidth: '62%', margin: 0, color: isDark(theme) ? '#9DB8FF' : '#1E40AF', fontSize: rem(16.5), lineHeight: 1.35, fontWeight: Bold._700, textAlign: 'right', overflowWrap: 'anywhere' },
}));

// ── Sending bar ──────────────────────────────────────────────────────────────

export const SendBar = styled('section')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: `${rem(14)} ${rem(16)}`,
  padding: `${rem(20)} ${rem(24)} ${rem(20)} ${rem(28)}`,
  borderRadius: rem(34),
  backgroundColor: isDark(theme) ? '#20252C' : INK,
  color: '#B9C0C5',
  '& .sentence': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: rem(9), flex: '1 1 auto', margin: 0, fontSize: rem(22), lineHeight: 1.4, fontWeight: Bold._600, letterSpacing: '-0.03em' },
  [theme.breakpoints.down('md')]: { padding: `${rem(18)} ${rem(16)} ${rem(16)} ${rem(18)}`, borderRadius: rem(28) },
}));

export const Blank = styled(ButtonBase)({
  maxWidth: rem(300),
  minHeight: rem(44),
  gap: rem(5),
  borderBottom: `3px solid ${LIME}`,
  color: floowColors.white,
  fontFamily: 'inherit',
  fontSize: 'inherit',
  fontWeight: Bold._700,
  letterSpacing: 'inherit',
  '& .value': { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& svg': { flex: 'none', color: LIME, fontSize: rem(22) },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3, borderRadius: rem(4) },
});

export const People = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(10),
  [theme.breakpoints.down('md')]: { width: '100%', gap: rem(8) },
}));

export const PersonButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(56),
  gap: rem(10),
  padding: `0 ${rem(20)} 0 ${rem(8)}`,
  borderRadius: rem(28),
  backgroundColor: floowColors.white,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  transition: 'transform .1s, filter .14s',
  '&:hover': { filter: 'brightness(.94)' },
  '&:active': { transform: 'scale(.97)' },
  '&.Mui-disabled': { opacity: 0.55 },
  '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 2 },
  '&.more': { padding: `0 ${rem(20)}`, backgroundColor: 'rgba(255,255,255,.14)', color: floowColors.white, '&:hover': { filter: 'brightness(1.25)' } },
  [theme.breakpoints.down('sm')]: { flex: '1 1 auto', justifyContent: 'center', padding: `0 ${rem(14)} 0 ${rem(8)}` },
}));

export const Prompt = styled('p')({ flex: 1, minWidth: rem(220), margin: 0, color: floowColors.white, fontSize: rem(19), lineHeight: 1.4, fontWeight: Bold._600, letterSpacing: '-0.02em' });
export const BarButton = styled(ButtonBase)({
  minHeight: rem(54),
  padding: `0 ${rem(24)}`,
  borderRadius: rem(18),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '&:hover': { filter: 'brightness(1.06)' },
  '&:focus-visible': { outline: `2px solid ${floowColors.white}`, outlineOffset: 2 },
});

// ── Lists to choose from ─────────────────────────────────────────────────────

export const MenuSearch = styled(InputBase)(({ theme }) => ({
  display: 'flex',
  margin: `${rem(4)} ${rem(10)} ${rem(8)}`,
  padding: `0 ${rem(14)}`,
  minHeight: rem(46),
  borderRadius: rem(12),
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  fontFamily: 'inherit',
  fontSize: rem(16),
  '&.Mui-focused': { outline: `2px solid ${brandFocusColor(theme)}` },
}));
export const MenuEmpty = styled('p')(({ theme }) => ({ margin: 0, padding: `${rem(10)} ${rem(18)} ${rem(14)}`, color: muted(theme), fontSize: rem(15.5), fontWeight: Bold._600 }));

export const Problems = styled(Box)(({ theme }) => ({
  ...paper(theme),
  padding: rem(24),
  boxShadow: hairline(theme),
  '& p': { margin: `0 0 ${rem(16)}`, fontSize: rem(18), fontWeight: Bold._700 },
}));
