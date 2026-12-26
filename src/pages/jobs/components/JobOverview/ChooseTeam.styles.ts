import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { MainButton, QuietButton, inkSurface, muted } from './JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const own = (...names: string[]) => ({ shouldForwardProp: (p: PropertyKey) => !names.includes(String(p)) });
const pop = keyframes`from { transform: scale(.4); } to { transform: none; }`;
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };

export const windowPaper = (theme: Theme) => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: rem(840),
  maxHeight: `calc(100% - ${rem(40)})`,
  margin: rem(20),
  borderRadius: rem(26),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: 'none',
  color: theme.palette.text.primary,
  overflow: 'hidden',
  [theme.breakpoints.down('sm')]: { maxHeight: 'none', margin: 0, borderRadius: 0 },
});

// ── The people ───────────────────────────────────────────────────────────────

export const Band = styled('header')(({ theme }) => ({
  ...inkSurface(theme),
  flex: 'none',
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '52%',
  padding: `${rem(24)} ${rem(28)} ${rem(8)}`,
  '& h1': { margin: 0, fontSize: rem(34), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.05em' },
  '& p': { margin: `${rem(6)} 0 0`, color: '#B7BDC4', fontSize: rem(16.5), lineHeight: 1.35, letterSpacing: '-0.015em' },
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(12)} ${rem(4)} ${rem(16)}`, '& h1': { fontSize: rem(26) }, '& p': { fontSize: rem(15.5) } },
}));
export const BandTop = styled(Box)({ flex: 'none', display: 'flex', justifyContent: 'space-between', gap: rem(14) });
export const Close = styled(ButtonBase)({ flex: 'none', width: rem(46), height: rem(46), borderRadius: '50%', backgroundColor: 'rgba(255,255,255,.14)', color: floowColors.white, '&:hover': { backgroundColor: 'rgba(255,255,255,.22)' }, '&.Mui-disabled': { opacity: 0.4 }, ...limeFocus });
export const Search = styled('input')({
  flex: 'none',
  width: '100%',
  height: rem(46),
  marginTop: rem(14),
  boxSizing: 'border-box',
  padding: `0 ${rem(16)}`,
  border: 0,
  borderRadius: rem(14),
  backgroundColor: 'rgba(255,255,255,.12)',
  color: floowColors.white,
  colorScheme: 'dark',
  fontFamily: 'inherit',
  // Smaller than 16px makes an iPhone zoom in when the box is tapped
  fontSize: rem(16),
  fontWeight: Bold._500,
  '&::placeholder': { color: '#B7BDC4', opacity: 1 },
  '&:focus': { outline: `2px solid ${LIME}` },
});
export const People = styled(Box)(({ theme }) => ({
  minHeight: 0,
  overflowY: 'auto',
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(${rem(108)}, 1fr))`,
  gap: `${rem(10)} ${rem(6)}`,
  margin: `${rem(12)} ${rem(-10)} 0`,
  padding: `${rem(8)} ${rem(4)} ${rem(16)}`,
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: `repeat(auto-fill, minmax(${rem(68)}, 1fr))`, gap: `${rem(8)} ${rem(2)}`, margin: `${rem(8)} ${rem(-8)} 0`, padding: `${rem(6)} 0 ${rem(12)}` },
}));
export const Person = styled(ButtonBase, own('$on'))<{ $on: boolean }>(({ theme, $on }) => ({
  flexDirection: 'column',
  justifyContent: 'flex-start',
  minWidth: 0,
  padding: rem(2),
  borderRadius: rem(16),
  color: floowColors.white,
  fontFamily: 'inherit',
  textAlign: 'center',
  transition: 'transform .2s cubic-bezier(.2,.9,.25,1)',
  '& > .ring': {
    position: 'relative',
    display: 'grid',
    width: rem(82),
    height: rem(82),
    boxSizing: 'border-box',
    padding: rem(6),
    borderRadius: '50%',
    boxShadow: `inset 0 0 0 3px ${$on ? LIME : 'rgba(255,255,255,.2)'}`,
    transition: 'box-shadow .2s',
  },
  '& > .ring > span:first-of-type': { width: '100%', height: '100%', border: 0, fontSize: rem(24), letterSpacing: '-0.02em', opacity: $on ? 1 : 0.6, transition: 'opacity .2s' },
  '& .tick': { position: 'absolute', right: rem(-1), bottom: rem(-1), display: 'grid', placeItems: 'center', width: rem(28), height: rem(28), borderRadius: '50%', backgroundColor: LIME, color: INK, boxShadow: `0 0 0 3px ${isDark(theme) ? '#20252C' : INK}`, animation: `${pop} .2s`, '& svg': { fontSize: rem(19) } },
  '& b': { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginTop: rem(9), fontSize: rem(16), lineHeight: 1.2, fontWeight: Bold._600, letterSpacing: '-0.022em', overflowWrap: 'anywhere' },
  '& small': { marginTop: rem(2), color: '#B7BDC4', fontSize: rem(14), lineHeight: 1.25 },
  '@media (hover: hover)': { '&:hover': { transform: 'translateY(-3px)' } },
  '&:active': { transform: 'scale(.96)' },
  ...limeFocus,
  ...calm,
  // A low laptop screen keeps more room for the steps
  '@media (max-height: 780px)': { '& > .ring': { width: rem(62), height: rem(62), padding: rem(5) }, '& > .ring > span:first-of-type': { fontSize: rem(18) }, '& .tick': { width: rem(24), height: rem(24) }, '& b': { marginTop: rem(6), fontSize: rem(15) } },
  [theme.breakpoints.down('sm')]: { '& > .ring': { width: rem(64), height: rem(64), padding: rem(5) }, '& > .ring > span:first-of-type': { fontSize: rem(18) }, '& .tick': { width: rem(24), height: rem(24), '& svg': { fontSize: rem(16) } }, '& b': { marginTop: rem(7), fontSize: rem(15) } },
}));

// ── The steps ────────────────────────────────────────────────────────────────

export const Head = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(12),
  minHeight: rem(56),
  padding: `0 ${rem(24)} 0 ${rem(28)}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  backgroundColor: isDark(theme) ? 'rgba(255,255,255,.04)' : '#F5F7F2',
  color: muted(theme),
  fontSize: rem(15.5),
  letterSpacing: '-0.015em',
  '& b': { color: theme.palette.text.primary, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { padding: `0 ${rem(12)} 0 ${rem(16)}` },
}));
export const GiveAll = styled(QuietButton)({ minHeight: rem(44), borderRadius: rem(22) });
export const List = styled('ul')({ flex: 1, minHeight: rem(120), overflowY: 'auto', listStyle: 'none', margin: 0, padding: 0 });
export const Step = styled('li')(({ theme }) => ({ '& + &': { borderTop: `1px solid ${theme.palette.divider}` } }));
export const StepLine = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  width: '100%',
  minHeight: rem(60),
  boxSizing: 'border-box',
  padding: `${rem(5)} ${rem(22)} ${rem(5)} ${rem(28)}`,
  fontFamily: 'inherit',
  textAlign: 'left',
  '& > .name': { flex: 1, minWidth: 0, fontSize: rem(16.5), lineHeight: 1.25, fontWeight: Bold._600, letterSpacing: '-0.022em', overflowWrap: 'anywhere' },
  '& > .name > small': { display: 'block', marginTop: rem(1), color: isDark(theme) ? '#F6C56B' : '#8A4B00', fontSize: rem(14.5), fontWeight: Bold._600 },
  '& > .few': { flex: 'none', display: 'flex', alignItems: 'center', gap: rem(-3), '& > span + span': { marginLeft: rem(-4) }, '& > small': { marginLeft: rem(5), color: muted(theme), fontSize: rem(14.5), fontWeight: Bold._600 } },
  '& > svg': { flex: 'none', color: muted(theme), transition: 'transform .2s' },
  '&[aria-expanded=true] > svg': { transform: 'rotate(180deg)' },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
  [theme.breakpoints.down('sm')]: { gap: rem(12), padding: `${rem(6)} ${rem(12)} ${rem(6)} ${rem(16)}` },
}));
export const Number = styled('span', own('$now'))<{ $now: boolean }>(({ theme, $now }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  minWidth: rem(32),
  height: rem(32),
  borderRadius: rem(16),
  backgroundColor: $now ? LIME : alpha(theme.palette.text.primary, 0.08),
  color: $now ? INK : theme.palette.text.primary,
  fontSize: rem(15),
  fontWeight: Bold._700,
}));
export const Toggles = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  maxWidth: '58%',
  [theme.breakpoints.down('sm')]: { maxWidth: 'none', justifyContent: 'flex-start', gap: rem(4), padding: `0 ${rem(12)} ${rem(12)} ${rem(54)}` },
}));
export const Toggle = styled(ButtonBase, own('$on'))<{ $on: boolean }>(({ theme, $on }) => ({
  width: rem(50),
  height: rem(50),
  borderRadius: '50%',
  '& > span': {
    width: rem(40),
    height: rem(40),
    fontSize: rem(13.5),
    transition: 'transform .15s',
    ...($on ? { border: 0 } : { border: `1.5px solid ${alpha(theme.palette.text.primary, 0.24)}`, backgroundColor: 'transparent', color: muted(theme), '& img': { opacity: 0.35, filter: 'grayscale(1)' } }),
  },
  '@media (hover: hover)': { '&:hover > span': { transform: 'scale(1.09)' } },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -1 },
  ...calm,
}));

export const Foot = styled('footer')(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: rem(20),
  padding: `${rem(16)} ${rem(24)} ${rem(18)} ${rem(28)}`,
  borderTop: `1px solid ${theme.palette.divider}`,
  '& p': { flex: 1, margin: 0, color: muted(theme), fontSize: rem(16), lineHeight: 1.4, letterSpacing: '-0.015em' },
  '& b': { color: theme.palette.text.primary, fontWeight: Bold._600 },
  '& .problem': { color: isDark(theme) ? '#FF9A8F' : '#B42318', fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { flexDirection: 'column', alignItems: 'stretch', gap: rem(10), padding: `${rem(11)} ${rem(14)} calc(${rem(14)} + env(safe-area-inset-bottom))` },
}));
export const Save = styled(MainButton)({ flex: 'none', minHeight: rem(54), padding: `0 ${rem(26)}`, borderRadius: rem(18), fontSize: rem(17), letterSpacing: '-0.025em' });
