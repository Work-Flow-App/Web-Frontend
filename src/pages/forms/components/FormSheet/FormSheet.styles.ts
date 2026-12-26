import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const red = (theme: Theme) => (isDark(theme) ? '#FF9A8F' : '#C93A2B');
/** Answers look written in blue pen */
const pen = (theme: Theme) => (isDark(theme) ? '#9DB8FF' : '#1E40AF');

export const Page = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(860),
  margin: '0 auto',
  boxSizing: 'border-box',
  padding: `${rem(14)} ${rem(16)} ${rem(40)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(8)} ${rem(8)} ${rem(28)}` },
}));

export const Bar = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(8), marginBottom: rem(12), '& > .space': { flex: 1 } });

export const Back = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  gap: rem(4),
  padding: `0 ${rem(12)} 0 ${rem(4)}`,
  borderRadius: rem(12),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const Top = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  '& h1': { margin: 0, color: theme.palette.text.primary, fontSize: rem(38), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em', textWrap: 'balance', overflowWrap: 'anywhere' },
  '& p': { margin: `${rem(7)} 0 0`, color: muted(theme), fontSize: rem(16.5), lineHeight: 1.4, fontWeight: Bold._600 },
  '& > div': { minWidth: 0 },
  [theme.breakpoints.down('sm')]: { alignItems: 'flex-start', gap: rem(14), '& h1': { fontSize: rem(28) }, '& p': { fontSize: rem(15.5) } },
}));

export const JobLink = styled(ButtonBase)(({ theme }) => ({
  color: theme.palette.text.primary,
  font: 'inherit',
  fontWeight: Bold._700,
  verticalAlign: 'baseline',
  textDecoration: 'underline',
  textUnderlineOffset: rem(3),
  // A bigger tap area without moving the words around it
  position: 'relative',
  '&::after': { content: '""', position: 'absolute', inset: `${rem(-12)} ${rem(-6)}` },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3, borderRadius: rem(3) },
}));

export const Steps = styled('ol')(({ theme }) => ({
  display: 'flex',
  gap: rem(6),
  listStyle: 'none',
  margin: `${rem(26)} 0`,
  padding: 0,
  [theme.breakpoints.down('sm')]: { margin: `${rem(20)} 0` },
}));

type StepLook = 'done' | 'problem' | 'ahead';
export const Step = styled('li', { shouldForwardProp: (p) => p !== '$look' && p !== '$now' })<{ $look: StepLook; $now: boolean }>(({ theme, $look, $now }) => ({
  flex: 1,
  minWidth: 0,
  color: $now ? theme.palette.text.primary : muted(theme),
  fontSize: rem(15.5),
  lineHeight: 1.3,
  fontWeight: Bold._700,
  '&::before': {
    content: '""',
    display: 'block',
    height: rem(9),
    marginBottom: rem(8),
    borderRadius: rem(5),
    backgroundColor: { done: LIME, problem: '#C93A2B', ahead: alpha(theme.palette.text.primary, 0.1) }[$look],
    transition: 'background-color .3s',
  },
  [theme.breakpoints.down('sm')]: { fontSize: rem(14) },
}));

export const Paper = styled('section')(({ theme }) => ({
  position: 'relative',
  padding: `${rem(12)} ${rem(34)} ${rem(28)}`,
  borderRadius: rem(16),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.14 : 0.08)}${isDark(theme) ? '' : ', 0 30px 50px -36px rgba(20,23,28,.5)'}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(8)} ${rem(18)} ${rem(20)}` },
}));

export const Stamp = styled('span')(({ theme }) => ({
  position: 'absolute',
  top: rem(22),
  right: rem(26),
  padding: `${rem(5)} ${rem(16)} ${rem(7)}`,
  border: `4px solid ${isDark(theme) ? LIME : '#4D7C0F'}`,
  borderRadius: rem(14),
  backgroundColor: theme.palette.colors.white,
  color: isDark(theme) ? LIME : '#4D7C0F',
  fontSize: rem(22),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  transform: 'rotate(-8deg)',
  pointerEvents: 'none',
  [theme.breakpoints.down('sm')]: { top: rem(14), right: rem(14), fontSize: rem(18) },
}));

export const Heading = styled('h2')(({ theme }) => ({
  margin: 0,
  paddingTop: rem(30),
  fontSize: rem(22),
  lineHeight: 1.25,
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  overflowWrap: 'anywhere',
  '& small': { display: 'block', marginTop: rem(4), color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500, letterSpacing: 0 },
}));

export const Question = styled(Box)(({ theme }) => ({
  padding: `${rem(16)} 0 ${rem(12)}`,
  borderBottom: `1.5px solid ${alpha(theme.palette.text.primary, 0.13)}`,
  '& .ask': { display: 'block', color: muted(theme), fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& .ask em': { color: red(theme), fontStyle: 'normal' },
  '& .help': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(14.5), lineHeight: 1.4, fontWeight: Bold._500 },
  '& .edit': { marginTop: rem(10), '& input, & textarea': { color: pen(theme), fontSize: rem(17), fontWeight: Bold._600 } },
  '& .files': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: rem(10), marginTop: rem(10) },
}));

export const Answer = styled('p', { shouldForwardProp: (p) => p !== '$look' })<{ $look: 'given' | 'no' | 'blank' }>(({ theme, $look }) => ({
  position: 'relative',
  display: 'inline-block',
  minHeight: rem(28),
  margin: `${rem(4)} 0 0`,
  color: { given: pen(theme), no: red(theme), blank: alpha(theme.palette.text.primary, 0.62) }[$look],
  fontSize: rem(19),
  lineHeight: 1.45,
  fontWeight: $look === 'blank' ? Bold._500 : Bold._700,
  letterSpacing: '-0.01em',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  '& svg': { position: 'absolute', left: rem(-17), top: rem(-9), width: rem(76), height: rem(48), pointerEvents: 'none' },
}));

export const Choices = styled(Box)({ display: 'flex', gap: rem(10), maxWidth: rem(360) });
export const Choice = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 1,
  minHeight: rem(54),
  gap: rem(6),
  borderRadius: rem(16),
  backgroundColor: $on ? (isDark(theme) ? LIME : floowColors.brand.ink) : alpha(theme.palette.text.primary, 0.06),
  color: $on ? (isDark(theme) ? floowColors.brand.ink : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

/** All the files together, above the paper */
export const Files = styled('section')(({ theme }) => ({
  marginBottom: rem(16),
  padding: `${rem(17)} ${rem(20)} ${rem(20)}`,
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.14 : 0.06)}, 0 24px 36px -30px rgba(20,23,28,.5)`,
  '& h2': { margin: `0 0 ${rem(12)}`, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.025em' },
  '& ul': { listStyle: 'none', display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${rem(170)}, 1fr))`, gap: rem(12), margin: 0, padding: 0 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(14)} ${rem(16)}`, '& ul': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: rem(8) } },
}));
export const FileTile = styled(ButtonBase)(({ theme }) => ({
  flexDirection: 'column',
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  width: '100%',
  height: '100%',
  borderRadius: rem(15),
  overflow: 'hidden',
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.14)}`,
  fontFamily: 'inherit',
  textAlign: 'left',
  transition: 'transform .2s, box-shadow .2s',
  '& .picture': { display: 'grid', placeItems: 'center', height: rem(104), overflow: 'hidden', backgroundColor: alpha(theme.palette.text.primary, 0.05), color: muted(theme) },
  '& .picture img': { width: '100%', height: '100%', objectFit: 'cover' },
  '& .picture svg': { fontSize: rem(42) },
  '& .label': { padding: `${rem(9)} ${rem(11)} ${rem(11)}`, fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.015em', overflowWrap: 'anywhere' },
  '@media (hover: hover)': { '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.14)}, 0 18px 26px -18px rgba(20,23,28,.55)` } },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3 },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  [theme.breakpoints.down('sm')]: { '& .picture': { height: rem(82) }, '& .label': { padding: `${rem(7)} ${rem(8)} ${rem(9)}`, fontSize: rem(14) } },
}));

export const FileLink = styled('a')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(12),
  maxWidth: '100%',
  minHeight: rem(44),
  color: pen(theme),
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  overflowWrap: 'anywhere',
  textUnderlineOffset: rem(3),
  '& img': { flex: 'none', width: rem(150), height: rem(108), objectFit: 'contain', borderRadius: rem(12), backgroundColor: floowColors.white, boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.12)}` },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3, borderRadius: rem(6) },
  [theme.breakpoints.down('sm')]: { '& img': { width: rem(112), height: rem(84) } },
}));

export const Actions = styled(Box)(({ theme }) => ({
  position: 'sticky',
  bottom: 0,
  zIndex: 2,
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(10),
  marginTop: rem(20),
  padding: `${rem(12)} 0`,
  '&:empty': { display: 'none' },
  '& > *': { flex: '1 1 auto', minHeight: rem(58), borderRadius: rem(18), fontSize: rem(17) },
  // The phone's menu bar covers the bottom of the screen
  [theme.breakpoints.down('md')]: { position: 'static' },
}));

export const Note = styled('p')(({ theme }) => ({ margin: `${rem(6)} 0 0`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.5, fontWeight: Bold._600, textAlign: 'center' }));
