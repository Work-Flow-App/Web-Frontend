import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Field, MainButton, QuietButton, muted } from '../JobOverview/JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const ground = (theme: Theme) => (isDark(theme) ? '#15181D' : '#EDF0EA');
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const appear = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`;
const glow = keyframes`from { background-color: #D3F59B; } to { background-color: #F1FCE0; }`;

export const windowPaper = (theme: Theme) => ({ backgroundColor: ground(theme), backgroundImage: 'none', color: theme.palette.text.primary, overflow: 'hidden' });

export const Close = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  zIndex: 2,
  top: rem(18),
  right: rem(18),
  width: rem(48),
  height: rem(48),
  borderRadius: '50%',
  backgroundColor: isDark(theme) ? '#2A3037' : '#DEE4D8',
  color: theme.palette.text.primary,
  '&.Mui-disabled': { opacity: 0.4 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
  [theme.breakpoints.down('sm')]: { top: rem(10), right: rem(12), width: rem(44), height: rem(44) },
}));

/** Two sides that scroll on their own on a computer; one under the other on a tablet */
export const Sides = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
  width: '100%',
  maxWidth: rem(1480),
  height: '100%',
  margin: '0 auto',
  '& > *': { minWidth: 0, minHeight: 0, overflowY: 'auto' },
  [theme.breakpoints.down('md')]: { display: 'block', overflowY: 'auto', '& > *': { overflow: 'visible' } },
}));

export const Left = styled(Box)(({ theme }) => ({
  padding: `${rem(48)} ${rem(28)} ${rem(40)} ${rem(64)}`,
  '& > *': { maxWidth: rem(540), marginLeft: 'auto', marginRight: 'auto' },
  [theme.breakpoints.down('lg')]: { padding: `${rem(36)} ${rem(20)} ${rem(32)} ${rem(32)}` },
  [theme.breakpoints.down('md')]: { padding: `${rem(26)} ${rem(28)} ${rem(8)}`, '& > *': { maxWidth: 'none' } },
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(14)} ${rem(24)}` },
}));

export const Right = styled(Box)(({ theme }) => ({
  padding: `${rem(48)} ${rem(90)} ${rem(48)} ${rem(28)}`,
  [theme.breakpoints.down('lg')]: { padding: `${rem(84)} ${rem(28)} ${rem(32)} ${rem(12)}` },
  [theme.breakpoints.down('md')]: { padding: `${rem(20)} ${rem(28)} ${rem(40)}` },
}));

export const Title = styled('h1')(({ theme }) => ({
  margin: `0 auto ${rem(26)}`,
  fontSize: rem(44),
  lineHeight: 1.05,
  fontWeight: Bold._700,
  letterSpacing: '-0.06em',
  overflowWrap: 'anywhere',
  [theme.breakpoints.down('lg')]: { fontSize: rem(36), marginBottom: rem(20) },
  [theme.breakpoints.down('md')]: { paddingRight: rem(60) },
  [theme.breakpoints.down('sm')]: { fontSize: rem(27), marginBottom: rem(18) },
}));

/** On a tablet the note and the dates stand beside each other */
export const Parts = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(24),
  [theme.breakpoints.between('sm', 'md')]: { gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)' },
}));
export const Part = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', gap: rem(9), '& > h2': { margin: `0 0 ${rem(2)}`, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.03em' } });

export const Sentence = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  minHeight: rem(58),
  padding: `${rem(9)} ${rem(16)} ${rem(9)} ${rem(14)}`,
  borderRadius: rem(17),
  backgroundColor: $on ? theme.palette.colors.white : alpha(theme.palette.colors.white, isDark(theme) ? 0.3 : 0.45),
  boxShadow: $on ? `0 0 0 1.5px ${isDark(theme) ? LIME : INK}` : `0 0 0 1px ${alpha(theme.palette.text.primary, 0.14)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  lineHeight: 1.32,
  fontWeight: Bold._600,
  letterSpacing: '-0.022em',
  textAlign: 'left',
  transition: 'background-color .18s, box-shadow .18s',
  '& > .dot': {
    flex: 'none',
    display: 'grid',
    placeItems: 'center',
    width: rem(28),
    height: rem(28),
    borderRadius: '50%',
    backgroundColor: $on ? LIME : 'transparent',
    boxShadow: $on ? 'none' : `inset 0 0 0 1.5px ${isDark(theme) ? '#8D949C' : '#7E868B'}`,
    color: INK,
  },
  '& svg': { fontSize: rem(20) },
  '&:hover': { backgroundColor: theme.palette.colors.white },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3 },
  ...calm,
}));

export const Own = styled(Field)({ height: rem(56), padding: `0 ${rem(18)}`, borderRadius: rem(17), fontSize: rem(16.5) });
export const Create = styled(MainButton)({ width: '100%', minHeight: rem(58), borderRadius: rem(19), fontSize: rem(18), letterSpacing: '-0.03em', '&[aria-disabled=true]': { opacity: 0.6 }, '& svg': { marginRight: rem(9), fontSize: rem(21) } });
export const Done = styled(QuietButton)({ width: '100%', minHeight: rem(52), marginTop: rem(9), borderRadius: rem(18), fontSize: rem(16.5) });
export const Small = styled('p')(({ theme }) => ({ margin: 0, color: muted(theme), fontSize: rem(15), lineHeight: 1.45, '& a': { color: 'inherit', fontWeight: Bold._600 } }));

export const Ready = styled(Box)(({ theme }) => ({
  paddingTop: '14vh',
  animation: `${appear} .32s cubic-bezier(.2,.9,.25,1)`,
  ...calm,
  '& > .tick': { display: 'grid', placeItems: 'center', width: rem(64), height: rem(64), borderRadius: '50%', backgroundColor: LIME, color: INK, '& svg': { fontSize: rem(36) } },
  '& h1': { margin: `${rem(20)} 0 ${rem(10)}` },
  '& > p': { margin: `0 0 ${rem(24)}`, color: muted(theme), fontSize: rem(17.5), lineHeight: 1.45, letterSpacing: '-0.015em' },
  [theme.breakpoints.down('md')]: { paddingTop: rem(12) },
  [theme.breakpoints.down('sm')]: { paddingTop: rem(76) },
}));

/** Stays at the bottom of a phone while the rest scrolls */
export const Bar = styled(Box)(({ theme }) => ({
  flex: 'none',
  padding: `${rem(10)} ${rem(14)} calc(${rem(14)} + env(safe-area-inset-bottom))`,
  boxShadow: `0 -1px 0 ${alpha(theme.palette.text.primary, 0.1)}`,
  '& > div': { display: 'flex', gap: rem(9) },
  '& > p': { margin: `0 ${rem(2)} ${rem(9)}` },
}));
export const Phone = styled(Box)({ display: 'flex', flexDirection: 'column', height: '100%', '& > :first-of-type': { flex: 1, minHeight: 0, overflowY: 'auto' } });
export const See = styled(QuietButton)({ flex: 'none', flexDirection: 'column', gap: 0, width: rem(86), minHeight: rem(58), padding: 0, borderRadius: rem(19), lineHeight: 1.25 });
export const sheetPaper = { margin: rem(12), width: `calc(100% - ${rem(24)})`, maxWidth: rem(520), maxHeight: `calc(100% - ${rem(24)})`, background: 'none', boxShadow: 'none', borderRadius: 0 };
export const SheetBody = styled(Box)({ overflowY: 'auto', borderRadius: rem(8) });

// ── The PDF ──────────────────────────────────────────────────────────────────
// It is paper, so it stays black on white in dark mode, in the type the real one is printed in.

export const Pdf = styled('section')({ containerType: 'inline-size', width: '100%', maxWidth: rem(600), margin: '0 auto' });
export const Sheet = styled(Box)({
  boxSizing: 'border-box',
  minHeight: '132cqw',
  padding: '7cqw 6.6cqw',
  borderRadius: rem(6),
  backgroundColor: '#fff',
  boxShadow: '0 1px 2px rgba(20,23,28,.1), 0 46px 70px -46px rgba(20,23,28,.5)',
  color: '#000',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: `clamp(${rem(13)}, 2.4cqw, ${rem(14.5)})`,
  lineHeight: 1.38,
  overflowWrap: 'anywhere',
  '& b': { fontWeight: Bold._700 },
  '& .head': { display: 'grid', gridTemplateColumns: '4fr 3fr 3fr', gap: '2cqw' },
  '& .head h2': { margin: '0 0 2.2cqw', fontSize: `clamp(${rem(22)}, 6.4cqw, ${rem(38)})`, lineHeight: 1, fontWeight: Bold._700, overflowWrap: 'normal' },
  '& .head b': { display: 'block' },
  '& .head div > div + div': { marginTop: '1.4cqw' },
  '& .bank': { marginTop: '3cqw' },
});

const columns = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 9cqw 13cqw 10cqw 15cqw', gap: '1.4cqw', '& > *': { textAlign: 'right' }, '& > :first-of-type': { textAlign: 'left' }, '@container (max-width: 460px)': { gridTemplateColumns: 'minmax(0, 1fr) 18cqw 12cqw 20cqw', '& > .many': { display: 'none' } } } as const;
export const PdfHead = styled(Box)({ ...columns, marginTop: '4.6cqw', padding: '1.2cqw .6cqw', borderTop: '1.5px solid #000', borderBottom: '1.5px solid #000', fontWeight: Bold._700 });
export const PdfLine = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ $on }) => ({
  '& .few': { display: 'none' },
  ...columns,
  width: '100%',
  minHeight: rem(46),
  padding: '1.2cqw .6cqw',
  borderBottom: '1px solid #ccc',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  color: $on ? 'inherit' : '#6B6B6B',
  textDecoration: $on ? 'none' : 'line-through',
  '& > .what': { display: 'flex', alignItems: 'center', gap: rem(10) },
  '& .text': { minWidth: 0 },
  '& small': { fontSize: 'inherit', color: '#5C5C5C' },
  '& small:not(.few)': { display: 'block' },
  '@container (max-width: 460px)': { gridTemplateColumns: 'minmax(0, 1fr) 18cqw 12cqw 20cqw', '& > .many': { display: 'none' }, '& .few': { display: 'block' } },
  '& .box': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(23), height: rem(23), borderRadius: rem(7), backgroundColor: $on ? INK : '#fff', boxShadow: `inset 0 0 0 1.5px ${$on ? INK : '#7E868B'}`, color: LIME, '& svg': { fontSize: rem(17) } },
  '&.Mui-disabled': { color: 'inherit' },
  '@media (hover: hover)': { '&:hover': { backgroundColor: '#F3F6EE' } },
  '&:focus-visible': { outline: '2px solid #5C9110', outlineOffset: 2 },
}));
export const PdfSums = styled('dl')({
  margin: '1.6cqw 0 0',
  '& > div': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 22cqw', gap: '2cqw', padding: '.7cqw .6cqw', textAlign: 'right' },
  '& dd': { margin: 0 },
  '& > div:last-of-type': { marginTop: '.6cqw', paddingTop: '1.4cqw', borderTop: '1.5px solid #000', fontSize: '1.15em', fontWeight: Bold._700 },
});
/** Tinted on the screen only, to show where the note goes */
export const PdfNote = styled(Box)({ margin: '3cqw -1.6cqw 0', padding: '1.6cqw', borderRadius: rem(8), backgroundColor: '#F1FCE0', animation: `${glow} 1s ease-out`, ...calm });
