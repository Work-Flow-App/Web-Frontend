import { Box, ButtonBase, Skeleton, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.08)' : '#EFF2EB');
const amber = (theme: Theme) => (isDark(theme) ? '#F6C56B' : '#8A4B00');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.16 : 0.08);
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3 } });
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;
const rise = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; }`;
const grow = keyframes`from { opacity: 0; transform: scale(.92) translateY(18px); } to { opacity: 1; transform: none; }`;

// ── The line of months ───────────────────────────────────────────────────────

export const MonthRow = styled(Box)(({ theme }) => ({ display: 'flex', alignItems: 'center', gap: rem(16), marginTop: rem(28), [theme.breakpoints.down('sm')]: { marginTop: rem(10) } }));
export const Months = styled(Box, hide$)<{ $count: number }>(({ theme, $count }) => ({
  position: 'relative',
  flex: 1,
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: `repeat(${$count}, minmax(0, 1fr))`,
  paddingBottom: rem(6),
  '&::after': { content: '""', position: 'absolute', left: 0, right: 0, bottom: rem(5), height: 2, backgroundColor: isDark(theme) ? 'rgba(255,255,255,.16)' : '#DDE2D8' },
}));
export const MonthButton = styled(ButtonBase, hide$)<{ $on: boolean; $quiet: boolean; $empty: boolean }>(({ theme, $on, $quiet, $empty }) => ({
  position: 'relative',
  display: 'block',
  minWidth: 0,
  minHeight: rem(62),
  padding: `0 ${rem(6)} ${rem(16)} 0`,
  borderRadius: rem(8),
  fontFamily: 'inherit',
  textAlign: 'left',
  '& span': { ...cut, display: 'block', color: muted(theme), fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.02em' },
  '& b': { ...cut, display: 'block', marginTop: rem(3), color: $empty || $quiet ? muted(theme) : theme.palette.text.primary, opacity: $empty || $quiet ? 0.75 : 1, fontSize: rem(21), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.045em', transition: 'color .15s, opacity .15s' },
  '& i': {
    position: 'absolute',
    zIndex: 1,
    left: 0,
    bottom: rem(-6),
    width: rem(12),
    height: rem(12),
    borderRadius: '50%',
    backgroundColor: $on ? floowColors.brand.lime : $empty ? (isDark(theme) ? '#59616A' : '#CBD1C6') : theme.palette.text.primary,
    boxShadow: `0 0 0 4px ${theme.palette.background.default}${$on ? `, 0 0 0 7px ${alpha(LIME, 0.5)}` : ''}`,
    transition: 'background-color .2s, box-shadow .2s',
  },
  '@media (hover: hover)': { '&:hover b': { color: theme.palette.text.primary, opacity: 1 } },
  ...focus(theme),
  ...calm,
  [theme.breakpoints.down('sm')]: { minHeight: rem(64), '& span': { fontSize: rem(14.5), letterSpacing: '-0.03em' }, '& b': { fontSize: rem(18) } },
}));
export const Arrows = styled(Box)({ flex: 'none', display: 'flex', gap: rem(7) });
export const Arrow = styled(ButtonBase)(({ theme }) => ({
  width: rem(44),
  height: rem(44),
  borderRadius: '50%',
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  '&.Mui-disabled': { opacity: 0.35 },
  ...focus(theme),
}));

// ── The total and the two buttons ────────────────────────────────────────────

export const Total = styled('p')(({ theme }) => ({ flex: 1, minWidth: 0, margin: 0, color: muted(theme), fontSize: rem(17), lineHeight: 1.4, letterSpacing: '-0.015em', '& b': { color: theme.palette.text.primary, fontWeight: Bold._700 }, [theme.breakpoints.down('sm')]: { fontSize: rem(16) } }));
export const TotalRow = styled(Box)(({ theme }) => ({ display: 'flex', alignItems: 'center', gap: rem(12), marginTop: rem(26), [theme.breakpoints.down('sm')]: { marginTop: rem(16) } }));
export const DueRow = styled(Box)(({ theme }) => ({ flex: 'none', display: 'flex', gap: rem(7), [theme.breakpoints.down('sm')]: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: rem(8), marginTop: rem(22) } }));
export const DueButton = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  gap: rem(7),
  minWidth: 0,
  minHeight: rem(44),
  padding: `0 ${rem(15)}`,
  borderRadius: rem(22),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : soft(theme),
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._600,
  letterSpacing: '-0.02em',
  whiteSpace: 'nowrap',
  '& small': { fontSize: 'inherit', opacity: 0.62 },
  '&:hover': { filter: isDark(theme) ? 'brightness(1.15)' : 'brightness(.97)' },
  ...focus(theme),
  [theme.breakpoints.down('sm')]: { minHeight: rem(46), padding: `0 ${rem(8)}`, fontSize: rem(15.5) },
}));

// ── The papers ───────────────────────────────────────────────────────────────

export const Desk = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(${rem(238)}, 1fr))`,
  gap: rem(20),
  margin: `${rem(18)} 0 0`,
  padding: 0,
  '& > li': { minWidth: 0 },
  [theme.breakpoints.down('md')]: { gridTemplateColumns: `repeat(auto-fill, minmax(${rem(186)}, 1fr))`, gap: rem(16) },
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(11), marginTop: rem(14) },
}));
export const Sheet = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  width: '100%',
  height: rem(262),
  padding: `${rem(20)} ${rem(20)} ${rem(17)}`,
  borderRadius: rem(14),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${line(theme)}, 0 16px 26px -22px rgba(20,23,28,${isDark(theme) ? 0.9 : 0.38})`,
  fontFamily: 'inherit',
  textAlign: 'left',
  animation: `${rise} .32s cubic-bezier(.2,.8,.2,1) backwards`,
  transition: 'transform .28s cubic-bezier(.2,.8,.2,1), box-shadow .28s',
  '@media (hover: hover)': { '&:hover': { transform: 'translateY(-6px) rotate(-.5deg)', boxShadow: `0 0 0 1px ${line(theme)}, 0 34px 44px -26px rgba(20,23,28,${isDark(theme) ? 1 : 0.42})` } },
  ...focus(theme),
  '& .head': { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: rem(8) },
  '& .number': { ...cut, minWidth: 0, color: muted(theme), fontSize: rem(14.5) },
  '& .sum': { ...cut, marginTop: rem(17), fontSize: rem(28), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.05em' },
  '& .who': { ...cut, marginTop: rem(5), fontSize: rem(16.5), lineHeight: 1.35, fontWeight: Bold._600, letterSpacing: '-0.03em' },
  '& .lines': { marginTop: rem(12) },
  '& .lines > span': { ...cut, display: 'block', padding: `${rem(6)} 0`, borderTop: `1px solid ${line(theme)}`, color: muted(theme), fontSize: rem(14.5), lineHeight: 1.3 },
  '& .due': { ...cut, marginTop: 'auto', color: muted(theme), fontSize: rem(15), fontWeight: Bold._600, letterSpacing: '-0.01em' },
  '& .due.soon': { color: amber(theme) },
  [theme.breakpoints.down('sm')]: { height: rem(220), padding: `${rem(15)} ${rem(14)} ${rem(13)}`, '& .sum': { marginTop: rem(13), fontSize: rem(22) }, '& .who': { fontSize: rem(15.5) }, '& .lines': { marginTop: rem(9) }, '& .lines > span': { padding: `${rem(5)} 0` } },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none', '&:hover': { transform: 'none' } },
}));
export const Face = styled('span', hide$)<{ $color: string }>(({ theme, $color }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  width: rem(38),
  height: rem(38),
  borderRadius: rem(11),
  backgroundColor: $color,
  color: floowColors.white,
  fontSize: rem(14.5),
  fontWeight: Bold._700,
  [theme.breakpoints.down('sm')]: { width: rem(34), height: rem(34) },
}));
export const Waiting = styled(Skeleton)({ display: 'inline-block', width: '70%', transform: 'none', borderRadius: rem(6) });
export const More = styled(Box)({ display: 'flex', justifyContent: 'center', marginTop: rem(22) });

// ── One invoice, grown to its full size ──────────────────────────────────────

export const dialogPaper = (theme: Theme) => ({
  overflow: 'visible',
  width: '100%',
  maxWidth: rem(440),
  margin: `${rem(28)} auto`,
  borderRadius: 0,
  background: 'none',
  boxShadow: 'none',
  [theme.breakpoints.down('sm')]: { width: `calc(100% - ${rem(24)})`, maxWidth: rem(440), margin: `${rem(20)} ${rem(12)} 0` },
});
export const backdrop = { backgroundColor: 'rgba(17,20,24,.62)' };
export const Paper = styled(Box)(({ theme }) => ({
  padding: `${rem(28)} ${rem(28)} ${rem(24)}`,
  borderRadius: rem(16),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: '0 34px 60px -34px rgba(20,23,28,.42)',
  animation: `${grow} .3s cubic-bezier(.2,.9,.25,1)`,
  ...calm,
  '& > header': { display: 'flex', justifyContent: 'space-between', gap: rem(16) },
  '& h2': { margin: 0, fontSize: rem(28), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.055em', textAlign: 'right' },
  '& .number': { marginTop: rem(3), color: muted(theme), fontSize: rem(15.5), textAlign: 'right', overflowWrap: 'anywhere' },
  '& .company': { minWidth: 0, fontSize: rem(15.5), fontWeight: Bold._600, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  [theme.breakpoints.down('sm')]: { padding: `${rem(22)} ${rem(20)} ${rem(18)}`, '& h2': { fontSize: rem(25) } },
}));
export const Logo = styled('span', hide$)<{ $picture: boolean }>(({ $picture }) => ({
  display: 'grid',
  placeItems: 'center',
  width: rem(46),
  height: rem(46),
  marginBottom: rem(9),
  overflow: 'hidden',
  borderRadius: rem(13),
  backgroundColor: $picture ? floowColors.white : INK,
  color: LIME,
  fontSize: rem(17),
  fontWeight: Bold._700,
  '& img': { width: '100%', height: '100%', objectFit: 'contain' },
}));
export const Facts = styled('dl')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: `${rem(14)} ${rem(16)}`,
  margin: `${rem(22)} 0 ${rem(18)}`,
  '& dt': { color: muted(theme), fontSize: rem(14.5), fontWeight: Bold._600 },
  '& dd': { margin: `${rem(2)} 0 0`, fontSize: rem(16), lineHeight: 1.35, fontWeight: Bold._600, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
}));
export const Lines = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  '& li': { display: 'flex', justifyContent: 'space-between', gap: rem(16), padding: `${rem(11)} 0`, borderTop: `1px solid ${line(theme)}`, fontSize: rem(15.5), lineHeight: 1.4, letterSpacing: '-0.015em' },
  '& li > span': { minWidth: 0, overflowWrap: 'anywhere' },
  '& li small': { color: muted(theme), fontSize: 'inherit' },
  '& li b': { flex: 'none', fontWeight: Bold._600 },
}));
export const Sums = styled('dl')(({ theme }) => ({
  margin: `${rem(4)} 0 0`,
  paddingTop: rem(9),
  borderTop: `1px solid ${line(theme)}`,
  '& > div': { display: 'flex', justifyContent: 'space-between', gap: rem(16), padding: `${rem(4)} 0`, color: muted(theme), fontSize: rem(15.5) },
  '& dd': { margin: 0 },
  '& > div:last-of-type': { alignItems: 'baseline', marginTop: rem(6), paddingTop: rem(10), borderTop: `2px solid ${theme.palette.text.primary}`, color: theme.palette.text.primary, fontSize: rem(21), fontWeight: Bold._700, letterSpacing: '-0.045em' },
}));

export const Actions = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: rem(9),
  marginTop: rem(14),
  [theme.breakpoints.down('sm')]: { position: 'sticky', bottom: 0, zIndex: 2, flexWrap: 'wrap', margin: `${rem(4)} ${rem(-12)} 0`, padding: `${rem(8)} ${rem(12)} ${rem(14)}` },
}));
export const Act = styled(ButtonBase, hide$)<{ $main?: boolean }>(({ theme, $main }) => ({
  flex: $main ? 1.4 : 1,
  gap: rem(8),
  minHeight: rem(54),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(18),
  backgroundColor: $main ? LIME : floowColors.white,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  whiteSpace: 'nowrap',
  '&:hover': { filter: 'brightness(1.06)' },
  '&.Mui-disabled': { opacity: 0.6 },
  '&:focus-visible': { outline: `3px solid ${floowColors.white}`, outlineOffset: 3 },
  [theme.breakpoints.down('sm')]: $main ? { minHeight: rem(56) } : { order: 3, flex: '1 0 100%', minHeight: rem(46), backgroundColor: '#2A3037', color: floowColors.white },
}));
/** Beside the paper, or next to the main button on a phone */
export const Turn = styled(ButtonBase, hide$)<{ $to: 'before' | 'next' }>(({ theme, $to }) => ({
  position: 'fixed',
  zIndex: 1,
  top: `calc(50% - ${rem(27)})`,
  [$to === 'before' ? 'right' : 'left']: `calc(50% + ${rem(246)})`,
  width: rem(54),
  height: rem(54),
  borderRadius: '50%',
  backgroundColor: floowColors.white,
  color: INK,
  boxShadow: '0 14px 30px -14px rgba(0,0,0,.6)',
  '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 3 },
  '& svg': { fontSize: rem(28) },
  [theme.breakpoints.down('sm')]: { position: 'static', flex: 'none', width: rem(56), height: rem(56), order: $to === 'before' ? 0 : 2 },
}));
export const Close = styled(ButtonBase)(({ theme }) => ({
  position: 'fixed',
  zIndex: 1,
  top: rem(16),
  right: rem(16),
  width: rem(48),
  height: rem(48),
  borderRadius: '50%',
  backgroundColor: 'rgba(255,255,255,.16)',
  color: floowColors.white,
  '&:hover': { backgroundColor: 'rgba(255,255,255,.26)' },
  '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 2 },
  [theme.breakpoints.down('sm')]: { position: 'static', display: 'flex', margin: `0 0 ${rem(8)} auto`, width: rem(44), height: rem(44) },
}));
