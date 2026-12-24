import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** Stays dark in both modes */
export const SHOWROOM = 'radial-gradient(90% 130% at 50% -30%, #3A424B 0, #1B2026 46%, #111418 100%)';
const ON_DARK_MUTED = '#B4BEC5';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const red = (theme: Theme) => (isDark(theme) ? '#FF9A8F' : '#B42318');
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.07)' : '#F1F4EE');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.12);
const lift = (theme: Theme) => (isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 26px 44px -36px rgba(20,23,28,.5)');
const focus = (theme: Theme, offset = 2) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: offset } });
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const glow = keyframes`0% { opacity: 0; transform: translateY(10px); } 25% { opacity: 1; transform: none; } 45% { box-shadow: 0 0 0 5px ${LIME}; } 100% { box-shadow: 0 0 0 0 transparent; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`;

// ── Top of the page ──────────────────────────────────────────────────────────

export const Narrow = styled(Box)({ maxWidth: rem(820), margin: '0 auto' });

export const Head = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  marginBottom: rem(22),
  '& > div': { flex: 1, minWidth: 0 },
  '& h1': { margin: 0, color: theme.palette.text.primary, fontSize: rem(40), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.05em' },
  '& p': { margin: `${rem(9)} 0 0`, color: muted(theme), fontSize: rem(18), lineHeight: 1.4, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { flexWrap: 'wrap', gap: rem(12), margin: `0 ${rem(4)} ${rem(16)}`, '& > div': { flex: '1 0 100%' }, '& h1': { fontSize: rem(30) }, '& p': { marginTop: rem(7), fontSize: rem(16.5) }, '& > button': { flex: 1 } },
}));
export const Back = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  gap: rem(8),
  margin: `0 0 ${rem(10)} ${rem(-6)}`,
  padding: `0 ${rem(12)} 0 ${rem(6)}`,
  borderRadius: rem(14),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  ...focus(theme),
}));
export const Skip = styled(Box)({ marginTop: rem(20), textAlign: 'center' });

export const Pills = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginBottom: rem(16) });
export const Pill = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(50),
  maxWidth: '100%',
  padding: `${rem(6)} ${rem(20)}`,
  borderRadius: rem(25),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : theme.palette.colors.white,
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  boxShadow: $on ? undefined : `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  textAlign: 'left',
  overflowWrap: 'anywhere',
  ...focus(theme),
}));
export const RoundPill = styled(ButtonBase)(({ theme }) => ({
  width: rem(50),
  height: rem(50),
  borderRadius: '50%',
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  ...focus(theme),
}));

// ── The form ─────────────────────────────────────────────────────────────────

export const Paper = styled('section')(({ theme }) => ({
  padding: rem(30),
  borderRadius: rem(36),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: lift(theme),
  '& h2': { margin: `${rem(30)} ${rem(3)} ${rem(13)}`, fontSize: rem(21.5), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  [theme.breakpoints.down('sm')]: { padding: `${rem(20)} ${rem(14)} ${rem(14)}`, borderRadius: rem(28), '& h2': { marginTop: rem(24), fontSize: rem(20) } },
}));
export const Every = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(18),
  '& b': { display: 'block', margin: `0 ${rem(3)} ${rem(7)}`, fontSize: rem(16.5), fontWeight: Bold._700 },
  [theme.breakpoints.down('sm')]: { gap: `${rem(14)} ${rem(9)}`, '& b': { fontSize: rem(16) } },
}));
/** Looks like a place to type, and isn't one */
export const Slot = styled(Box, hide$)<{ $own?: boolean }>(({ theme, $own }) => ({
  display: 'flex',
  alignItems: 'center',
  minHeight: rem($own ? 52 : 56),
  padding: `${rem(6)} ${rem(16)}`,
  borderRadius: rem(16),
  backgroundColor: $own ? theme.palette.colors.white : soft(theme),
  color: muted(theme),
  boxShadow: $own ? `inset 0 0 0 1.5px ${isDark(theme) ? line(theme) : '#D3DFBD'}` : undefined,
  fontSize: rem(16.5),
  lineHeight: 1.25,
  fontWeight: Bold._600,
  [theme.breakpoints.down('sm')]: { padding: `${rem(6)} ${rem(13)}`, fontSize: rem(16) },
}));
export const Own = styled('ul')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(10),
  margin: 0,
  padding: 0,
  listStyle: 'none',
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const OwnBox = styled('li', hide$)<{ $wide: boolean; $fresh: boolean }>(({ theme, $wide, $fresh }) => ({
  gridColumn: $wide ? '1 / -1' : undefined,
  minWidth: 0,
  padding: `${rem(10)} ${rem(16)} ${rem(16)}`,
  borderRadius: rem(22),
  backgroundColor: isDark(theme) ? 'rgba(163,230,53,.1)' : '#F3FAE4',
  animation: $fresh ? `${glow} 1.8s ease-out` : undefined,
  '& header': { display: 'flex', alignItems: 'center', gap: rem(8), minHeight: rem(48) },
  '& header b': { flex: 1, minWidth: 0, fontSize: rem(16.5), lineHeight: 1.25, fontWeight: Bold._700, overflowWrap: 'anywhere' },
  '& header small': { display: 'block', marginTop: rem(1), color: red(theme), fontSize: rem(15), fontWeight: Bold._600 },
  '& button': { flex: 'none', minHeight: rem(46), padding: `0 ${rem(5)}`, border: 0, borderRadius: rem(10), background: 'none', color: theme.palette.text.primary, cursor: 'pointer', fontFamily: 'inherit', fontSize: rem(16), fontWeight: Bold._700, textDecoration: 'underline', textUnderlineOffset: rem(4), ...focus(theme) },
  ...calm,
  [theme.breakpoints.down('sm')]: { gridColumn: 'auto', padding: `${rem(8)} ${rem(13)} ${rem(14)}` },
}));
export const Picks = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(7),
  '& span': { display: 'inline-flex', alignItems: 'center', minHeight: rem(42), padding: `${rem(4)} ${rem(16)}`, borderRadius: rem(21), backgroundColor: theme.palette.colors.white, boxShadow: `inset 0 0 0 1.5px ${isDark(theme) ? line(theme) : '#D3DFBD'}`, fontSize: rem(16), fontWeight: Bold._700, overflowWrap: 'anywhere' },
}));
export const Empty = styled(Box)(({ theme }) => ({ '& p': { margin: `0 ${rem(3)} ${rem(12)}`, color: muted(theme), fontSize: rem(17), fontWeight: Bold._600 }, '& button': { width: '100%', whiteSpace: 'normal', padding: `${rem(8)} ${rem(20)}` } }));
export const AddArea = styled(Box)(({ theme }) => ({
  marginTop: rem(18),
  // On a phone the button is always in reach, just above the menu at the bottom
  [theme.breakpoints.down('sm')]: { position: 'sticky', bottom: `calc(${rem(74)} + env(safe-area-inset-bottom))`, zIndex: 2 },
}));
export const AddButton = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(66),
  gap: rem(10),
  borderRadius: rem(22),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(19.5),
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  '& svg': { fontSize: rem(28) },
  '&:hover': { filter: 'brightness(1.05)' },
  ...focus(theme, 3),
  [theme.breakpoints.down('sm')]: { boxShadow: '0 16px 26px -12px rgba(20,23,28,.55)' },
}));
export const Foot = styled('footer')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(12),
  margin: `${rem(14)} ${rem(6)} 0`,
  color: muted(theme),
  fontSize: rem(16.5),
  fontWeight: Bold._600,
}));

// ── Windows ──────────────────────────────────────────────────────────────────

export const Write = styled('form')({ display: 'flex', gap: rem(9), '& > button': { minHeight: rem(56), borderRadius: rem(18) } });
export const Says = styled('p', hide$)<{ $wrong?: boolean }>(({ theme, $wrong }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  minHeight: rem(24),
  margin: `${rem(12)} ${rem(2)} 0`,
  color: $wrong ? red(theme) : theme.palette.text.primary,
  fontSize: rem(16),
  lineHeight: 1.35,
  fontWeight: Bold._700,
  '& svg': { flex: 'none', color: isDark(theme) ? LIME : '#5F8F12' },
}));
export const Chips = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginBottom: rem(10) });
export const Chip = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(50),
  gap: rem(6),
  padding: `0 ${rem(19)} 0 ${rem($on ? 13 : 19)}`,
  borderRadius: rem(25),
  backgroundColor: $on ? LIME : soft(theme),
  color: $on ? INK : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  '&:hover': { boxShadow: `inset 0 0 0 2px ${theme.palette.text.primary}` },
  ...focus(theme),
}));
export const ChoiceTag = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: rem(46),
  paddingLeft: rem(17),
  borderRadius: rem(23),
  backgroundColor: soft(theme),
  fontSize: rem(16),
  fontWeight: Bold._700,
  overflowWrap: 'anywhere',
  '& button': { display: 'grid', placeItems: 'center', flex: 'none', width: rem(44), height: rem(46), padding: 0, border: 0, borderRadius: rem(23), background: 'none', color: 'inherit', cursor: 'pointer', '& svg': { fontSize: rem(18) }, ...focus(theme) },
}));
export const Kinds = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: rem(8), [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } }));
export const KindPick = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  flexDirection: 'column',
  gap: rem(5),
  minHeight: rem(72),
  borderRadius: rem(19),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : soft(theme),
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  '& svg': { fontSize: rem(23) },
  ...focus(theme),
}));
export const Note = styled('p')(({ theme }) => ({ margin: `${rem(12)} ${rem(2)} 0`, color: red(theme), fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._600 }));
export const Must = styled('label')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  margin: `${rem(20)} ${rem(2)} ${rem(16)}`,
  cursor: 'pointer',
  '& > span:first-of-type': { flex: 1, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._600 },
  '& b': { display: 'block', color: theme.palette.text.primary, fontSize: rem(17), fontWeight: Bold._700 },
}));
export const Tools = styled(Box)(({ theme }) => ({ display: 'flex', flexWrap: 'wrap', gap: rem(8), '& > button': { flex: '1 1 auto', gap: rem(6), padding: `0 ${rem(14)}` }, '& .danger': { color: red(theme) } }));

// ── What work do you do ──────────────────────────────────────────────────────

export const Picker = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(24), '@media (min-width: 1024px)': { gridTemplateColumns: 'minmax(0, 1fr) clamp(330px, 36%, 410px)', alignItems: 'start' } });
export const Trades = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 215px), 1fr))',
  gap: rem(11),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(9) },
}));
export const TradeTile = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  justifyContent: 'flex-start',
  gap: rem(13),
  minHeight: rem(94),
  padding: `${rem(14)} ${rem(13)}`,
  borderRadius: rem(27),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: $on ? `0 0 0 3px ${theme.palette.text.primary}` : lift(theme),
  fontFamily: 'inherit',
  textAlign: 'left',
  transition: 'box-shadow .15s',
  '& i': { display: 'grid', placeItems: 'center', flex: 'none', width: rem(62), height: rem(62), borderRadius: rem(19), color: INK },
  '& b': { minWidth: 0, fontSize: rem(18), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.03em', overflowWrap: 'break-word' },
  ...focus(theme, 4),
  ...calm,
  [theme.breakpoints.down('sm')]: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', gap: rem(12), minHeight: rem(136), padding: rem(14), boxShadow: lift(theme), '& i': { width: rem(56), height: rem(56) }, '& b': { fontSize: rem(16.5) } },
}));
export const Dark = styled('aside')({ position: 'sticky', top: rem(16), maxHeight: 'calc(100dvh - 90px)', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,.28) transparent', padding: `${rem(28)} ${rem(22)} ${rem(22)}`, borderRadius: rem(36), background: SHOWROOM, color: floowColors.white });
export const TradeForm = styled(Box)({
  animation: `${rise} .25s ease-out`,
  '& h2': { margin: 0, fontSize: rem(27), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& > p': { margin: `${rem(8)} 0 ${rem(17)}`, color: ON_DARK_MUTED, fontSize: rem(16.5), lineHeight: 1.4, fontWeight: Bold._600 },
  '& > div': { display: 'grid', gap: rem(7) },
  '& label .MuiInputBase-root': { backgroundColor: floowColors.white, color: INK, '& input::placeholder': { color: '#5A6165', opacity: 1 } },
  ...calm,
});
export const Tick = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  justifyContent: 'flex-start',
  gap: rem(13),
  minHeight: rem(58),
  padding: `${rem(7)} ${rem(16)} ${rem(7)} ${rem(12)}`,
  borderRadius: rem(19),
  backgroundColor: 'rgba(255,255,255,.08)',
  color: floowColors.white,
  fontFamily: 'inherit',
  textAlign: 'left',
  '& i': { display: 'grid', placeItems: 'center', flex: 'none', width: rem(31), height: rem(31), boxSizing: 'border-box', borderRadius: rem(10), backgroundColor: $on ? LIME : 'transparent', border: `2px solid ${$on ? LIME : 'rgba(255,255,255,.55)'}`, color: INK, '& svg': { fontSize: rem(22) } },
  '& span': { minWidth: 0, opacity: $on ? 1 : 0.62 },
  '& b': { display: 'block', fontSize: rem(17), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(2), color: ON_DARK_MUTED, fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._600 },
  '&:hover': { backgroundColor: 'rgba(255,255,255,.12)' },
  ...limeFocus,
}));
export const Use = styled(ButtonBase)({
  width: '100%',
  minHeight: rem(64),
  marginTop: rem(16),
  borderRadius: rem(22),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(19),
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  '&:hover': { filter: 'brightness(1.05)' },
  '&.Mui-disabled': { opacity: 0.6 },
  '&:focus-visible': { outline: `2px solid ${floowColors.white}`, outlineOffset: 3 },
});
