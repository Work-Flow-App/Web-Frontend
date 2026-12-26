import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** The certificate stays dark in both modes */
const NIGHT = 'radial-gradient(120% 70% at 100% 0, #38424B 0, #1C2127 48%, #14171C 100%)';
const ON_DARK = '#B9C1C6';
const GREEN_ON_DARK = '#B7F25A';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.08)' : '#F1F3EE');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const pop = keyframes`0% { transform: scale(.6); opacity: 0; } 70% { transform: scale(1.06); } 100% { transform: none; opacity: 1; }`;

export const Frame = styled('form')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `${rem(372)} minmax(0, 1fr)`,
  gap: rem(30),
  height: `min(${rem(772)}, calc(100dvh - 64px))`,
  padding: rem(16),
  boxSizing: 'border-box',
  [theme.breakpoints.down('lg')]: { gridTemplateColumns: `${rem(290)} minmax(0, 1fr)`, gap: rem(22) },
  [theme.breakpoints.down('md')]: { display: 'flex', flexDirection: 'column', gap: 0, height: 'auto', maxHeight: '92dvh', padding: 0 },
}));

// ── The certificate that fills in ────────────────────────────────────────────

export const Card = styled(Box, hide$)<{ $over: boolean }>(({ theme, $over }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  padding: rem(24),
  overflow: 'hidden',
  borderRadius: rem(28),
  background: NIGHT,
  color: floowColors.white,
  boxShadow: $over ? `inset 0 0 0 3px ${LIME}` : undefined,
  '& .who': { display: 'flex', alignItems: 'center', gap: rem(13), minHeight: rem(48), fontSize: rem(18), fontWeight: Bold._700, letterSpacing: '-0.03em', overflowWrap: 'anywhere' },
  '& .who > i': { flex: 'none', width: rem(48), height: rem(48), border: '2px dashed #68737B', borderRadius: '50%' },
  '& .middle': { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 0, padding: `${rem(12)} 0` },
  '& .kind': { color: ON_DARK, fontSize: rem(16), fontWeight: Bold._500 },
  '& .name': { display: '-webkit-box', overflow: 'hidden', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, fontSize: rem(34), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.05em', overflowWrap: 'anywhere' },
  '& .until': { marginTop: rem(22), color: ON_DARK, fontSize: rem(16), fontWeight: Bold._500 },
  '& .until b': { display: 'block', marginTop: rem(2), color: floowColors.white, fontSize: rem(27), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& .until b.set': { color: GREEN_ON_DARK },
  [theme.breakpoints.down('lg')]: { padding: rem(20), '& .name': { fontSize: rem(28) }, '& .until b': { fontSize: rem(23) } },
  // On a phone and a small tablet the same card lies down above the questions
  [theme.breakpoints.down('md')]: {
    flex: 'none',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr)',
    columnGap: rem(12),
    rowGap: rem(12),
    margin: `0 ${rem(12)}`,
    padding: rem(14),
    borderRadius: rem(24),
    '& .who': { minHeight: 0, '& > span:last-of-type': { display: 'none' } },
    '& .who > i': { width: rem(42), height: rem(42) },
    '& .middle': { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: rem(10), alignItems: 'center', padding: 0 },
    '& .kind': { fontSize: rem(15), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    '& .name': { WebkitLineClamp: 1, fontSize: rem(19), lineHeight: 1.25, letterSpacing: '-0.035em' },
    '& .until': { marginTop: 0, fontSize: rem(15), textAlign: 'right' },
    '& .until b': { marginTop: 0, fontSize: rem(17.5), letterSpacing: '-0.03em' },
  },
}));

export const Seal = styled(Box)(({ theme }) => ({
  display: 'grid',
  placeItems: 'center',
  width: rem(80),
  height: rem(80),
  marginBottom: rem(18),
  borderRadius: rem(25),
  backgroundColor: LIME,
  color: INK,
  animation: `${pop} .32s cubic-bezier(.2,.8,.2,1)`,
  '& svg': { fontSize: rem(44) },
  [theme.breakpoints.down('md')]: { display: 'none' },
  ...calm,
}));

export const FileButton = styled(ButtonBase, hide$)<{ $has: boolean }>(({ theme, $has }) => ({
  width: '100%',
  minHeight: rem(70),
  justifyContent: 'flex-start',
  gap: rem(12),
  padding: `${rem(8)} ${rem(16)}`,
  borderRadius: rem(19),
  backgroundColor: $has ? 'rgba(255,255,255,.1)' : LIME,
  color: $has ? floowColors.white : INK,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  lineHeight: 1.3,
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  textAlign: 'left',
  '& > span:first-of-type': { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', ...($has && { whiteSpace: 'nowrap' }) },
  '& img': { flex: 'none', width: rem(46), height: rem(46), borderRadius: rem(11), objectFit: 'cover' },
  '& u': { flex: 'none', fontSize: rem(15.5), textUnderlineOffset: rem(4) },
  '&:hover': { filter: 'brightness(1.07)' },
  '&:focus-visible': { outline: `3px solid ${floowColors.white}`, outlineOffset: 2 },
  [theme.breakpoints.down('md')]: { gridColumn: '1 / -1', minHeight: rem(54), borderRadius: rem(16) },
}));

// ── The questions ────────────────────────────────────────────────────────────

export const Side = styled(Box)(({ theme }) => ({ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, [theme.breakpoints.down('md')]: { display: 'contents' } }));

export const Head = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: `${rem(6)} ${rem(6)} ${rem(10)} 0`,
  '& h2': { flex: 1, margin: 0, color: theme.palette.text.primary, fontSize: rem(30), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.05em' },
  [theme.breakpoints.down('md')]: { order: -1, padding: `${rem(14)} ${rem(12)} ${rem(12)} ${rem(20)}`, '& h2': { fontSize: rem(24.5) } },
}));

export const Round = styled(ButtonBase)(({ theme }) => ({ flex: 'none', width: rem(46), height: rem(46), borderRadius: '50%', backgroundColor: soft(theme), color: theme.palette.text.primary, ...focus(theme) }));

export const Questions = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(22),
  minHeight: 0,
  overflowY: 'auto',
  // Room for the ring around a chosen face
  padding: `${rem(8)} ${rem(8)} ${rem(16)}`,
  marginLeft: rem(-8),
  [theme.breakpoints.down('md')]: { marginLeft: 0, padding: `${rem(18)} ${rem(18)} ${rem(20)}`, minHeight: rem(120) },
}));

export const Question = styled('section')(({ theme }) => ({
  '& h3': { margin: `0 0 ${rem(10)}`, color: theme.palette.text.primary, fontSize: rem(18.5), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > * + .next': { marginTop: rem(9) },
}));

export const People = styled(Box)(({ theme }) => ({ display: 'flex', flexWrap: 'wrap', gap: `${rem(12)} ${rem(4)}`, margin: `0 ${rem(-8)}`, [theme.breakpoints.down('sm')]: { columnGap: 0 } }));
export const PersonButton = styled(ButtonBase, hide$)<{ $on?: boolean }>(({ theme, $on }) => ({
  flexDirection: 'column',
  justifyContent: 'flex-start',
  gap: rem(7),
  width: rem(76),
  padding: `${rem(5)} ${rem(2)}`,
  borderRadius: rem(16),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  lineHeight: 1.2,
  fontWeight: $on ? Bold._700 : Bold._500,
  overflowWrap: 'anywhere',
  '& > .face': { display: 'grid', placeItems: 'center', borderRadius: '50%', boxShadow: $on ? `0 0 0 3px ${theme.palette.colors.white}, 0 0 0 6px ${LIME}` : undefined, transition: 'box-shadow .18s' },
  '& > .find': { width: rem(52), height: rem(52), backgroundColor: soft(theme) },
  '& small': { display: 'block', maxWidth: '100%', marginTop: rem(-5), overflow: 'hidden', color: muted(theme), fontSize: rem(13), fontWeight: Bold._500, textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  ...focus(theme),
  // Five faces and Find on one line
  [theme.breakpoints.down('sm')]: { width: `${100 / 6}%` },
}));

export const Found = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  maxHeight: rem(236),
  margin: `${rem(8)} 0 0`,
  padding: rem(5),
  overflowY: 'auto',
  borderRadius: rem(19),
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  '& button': { width: '100%', minHeight: rem(54), justifyContent: 'flex-start', gap: rem(12), padding: `${rem(5)} ${rem(10)}`, borderRadius: rem(14), color: theme.palette.text.primary, fontFamily: 'inherit', fontSize: rem(16.5), fontWeight: Bold._600, textAlign: 'left', ...focus(theme) },
  '& button:hover': { backgroundColor: soft(theme) },
  '& small': { display: 'block', color: muted(theme), fontSize: rem(15), fontWeight: Bold._500 },
  '& .none': { padding: rem(14), color: muted(theme), fontSize: rem(16) },
}));

export const Choices = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(7) });
export const Choice = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(47),
  gap: rem(6),
  padding: `0 ${rem(13)}`,
  borderRadius: rem(15),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : soft(theme),
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._600,
  letterSpacing: '-0.02em',
  transition: 'background-color .15s, color .15s',
  '& svg': { fontSize: rem(20) },
  ...focus(theme),
}));

export const Field = styled(InputBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(52),
  padding: `0 ${rem(16)}`,
  gap: rem(9),
  borderRadius: rem(16),
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  colorScheme: theme.palette.mode,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  '& input': { padding: 0, height: rem(28) },
  '& input::placeholder': { color: muted(theme), opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));

export const Ask = styled('label')(({ theme }) => ({ display: 'block', minWidth: 0, color: muted(theme), fontSize: rem(15.5), fontWeight: Bold._600, '& > span': { display: 'block', marginBottom: rem(6) } }));
export const Pair = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(10), [theme.breakpoints.down('sm')]: { gap: rem(8), '& .MuiInputBase-root': { padding: `0 ${rem(11)}` } } }));

export const More = styled(ButtonBase)(({ theme }) => ({ alignSelf: 'flex-start', minHeight: rem(44), padding: `0 ${rem(4)}`, borderRadius: rem(8), color: theme.palette.text.primary, fontFamily: 'inherit', fontSize: rem(16), fontWeight: Bold._600, textDecoration: 'underline', textUnderlineOffset: rem(4), ...focus(theme) }));

export const Foot = styled(Box)(({ theme }) => ({ flex: 'none', paddingTop: rem(12), [theme.breakpoints.down('md')]: { padding: `${rem(10)} ${rem(12)} ${rem(14)}`, boxShadow: `0 -1px 0 ${line(theme)}` } }));

export const Save = styled(ButtonBase, hide$)<{ $ready: boolean }>(({ theme, $ready }) => ({
  width: '100%',
  minHeight: rem(60),
  borderRadius: rem(20),
  backgroundColor: $ready ? LIME : isDark(theme) ? 'rgba(255,255,255,.12)' : '#E6E9E2',
  color: $ready ? INK : isDark(theme) ? '#E3E7E8' : '#434B50',
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._700,
  letterSpacing: '-0.025em',
  transition: 'background-color .2s, color .2s',
  ...focus(theme),
}));

// ── Saved ────────────────────────────────────────────────────────────────────

export const Saved = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: `${rem(30)} ${rem(20)}`,
  textAlign: 'center',
  '& .tick': { display: 'grid', placeItems: 'center', width: rem(92), height: rem(92), borderRadius: '50%', backgroundColor: LIME, color: INK, animation: `${pop} .32s cubic-bezier(.2,.8,.2,1)`, ...calm },
  '& .tick svg': { fontSize: rem(54) },
  '& h2': { maxWidth: '100%', margin: `${rem(22)} 0 ${rem(8)}`, color: theme.palette.text.primary, fontSize: rem(33), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.05em', overflowWrap: 'anywhere' },
  '& p': { maxWidth: rem(400), margin: 0, color: muted(theme), fontSize: rem(17), lineHeight: 1.45 },
  '& .next': { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: rem(9), marginTop: rem(26) },
  [theme.breakpoints.down('sm')]: { '& h2': { fontSize: rem(27) } },
}));

