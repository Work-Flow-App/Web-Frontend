import { Box, ButtonBase, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { muted } from './JobOverview.styles';

const { lime: LIME } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.05)' : '#F7F9F4');
const green = (theme: Theme) => (isDark(theme) ? '#B7F25A' : '#3F6B0B');
const appear = keyframes`from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; }`;

export const Paper = styled(Box)({ padding: rem(8) });
export const Question = styled('p')(({ theme }) => ({ margin: 0, padding: `${rem(12)} ${rem(16)} ${rem(8)}`, color: muted(theme), fontSize: rem(16), fontWeight: Bold._600, letterSpacing: '-0.015em' }));
export const Find = styled(Box)({ padding: `${rem(2)} ${rem(16)} ${rem(10)}` });

export const Option = styled(Box, { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ theme, $open }) => ({ borderRadius: rem(18), backgroundColor: $open ? soft(theme) : 'transparent', transition: 'background-color .2s' }));
export const OptionButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  minHeight: rem(68),
  padding: `${rem(10)} ${rem(16)}`,
  borderRadius: rem(18),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '& > span:first-of-type': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(18), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.03em', overflowWrap: 'anywhere' },
  '& small': { display: 'flex', alignItems: 'center', gap: rem(9), marginTop: rem(5), color: muted(theme), fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._500 },
  '@media (hover: hover)': { '&:hover': { backgroundColor: soft(theme) } },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
}));
/** One small line for each step: a long workflow looks long */
export const Dots = styled('span', { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  display: 'flex',
  gap: rem(3),
  '& i': { width: rem(10), height: rem(5), borderRadius: rem(3), backgroundColor: $on ? LIME : isDark(theme) ? 'rgba(255,255,255,.22)' : '#D3DACB', transition: 'background-color .2s' },
}));

export const Inside = styled(Box)({ padding: `${rem(2)} ${rem(16)} ${rem(16)}`, animation: `${appear} .22s cubic-bezier(.2,.8,.2,1)`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } });
export const Steps = styled('ol')(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  '& li': { position: 'relative', display: 'flex', alignItems: 'flex-start', gap: rem(13), padding: `${rem(7)} 0`, fontSize: rem(16.5), lineHeight: 1.35, fontWeight: Bold._500, letterSpacing: '-0.02em' },
  '& li > i': { position: 'relative', zIndex: 1, flex: 'none', display: 'grid', placeItems: 'center', width: rem(28), height: rem(28), borderRadius: '50%', backgroundColor: isDark(theme) ? '#33402A' : '#EAF5D8', color: green(theme), fontSize: rem(14.5), fontStyle: 'normal', fontWeight: Bold._700 },
  '& li:not(:last-of-type)::before': { content: '""', position: 'absolute', left: rem(13), top: rem(30), bottom: rem(-8), width: 2, backgroundColor: isDark(theme) ? '#33402A' : '#DDEBC4' },
  '& li > span': { flex: 1, minWidth: 0, paddingTop: rem(3), overflowWrap: 'anywhere' },
  '& li > small': { flex: 'none', paddingTop: rem(4), color: muted(theme), fontSize: rem(15) },
}));
export const Save = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  marginTop: rem(12),
  '& > button': { flex: 'none', minHeight: rem(50), fontSize: rem(16.5), borderRadius: rem(16) },
  '& > p': { margin: 0, color: muted(theme), fontSize: rem(15), lineHeight: 1.4 },
  [theme.breakpoints.down('sm')]: { flexDirection: 'column', alignItems: 'stretch', gap: rem(10), '& > button': { minHeight: rem(54) }, '& > p': { textAlign: 'center' } },
}));

export const NewOne = styled(ButtonBase)(({ theme }) => ({
  justifyContent: 'flex-start',
  gap: rem(10),
  width: '100%',
  minHeight: rem(56),
  padding: `0 ${rem(16)}`,
  borderRadius: rem(18),
  color: green(theme),
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  letterSpacing: '-0.025em',
  '@media (hover: hover)': { '&:hover': { backgroundColor: soft(theme) } },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
}));
export const Line = styled('hr')(({ theme }) => ({ height: 1, margin: `${rem(6)} ${rem(16)}`, border: 0, backgroundColor: theme.palette.divider }));
