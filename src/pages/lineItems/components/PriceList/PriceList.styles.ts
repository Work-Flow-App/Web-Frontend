import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** The price tag stays dark in both modes */
const NIGHT = 'radial-gradient(120% 70% at 100% 0, #38424B 0, #1C2127 48%, #14171C 100%)';
const ON_DARK = '#B9C1C6';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 } };
const glow = keyframes`from { background-color: ${LIME}; } to { background-color: transparent; }`;

export const Around = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `minmax(0, 1fr) ${rem(404)}`,
  alignItems: 'start',
  gap: rem(24),
  '&.alone': { gridTemplateColumns: 'minmax(0, 1fr)' },
  [theme.breakpoints.down('lg')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

export const Side = styled(Box)(({ theme }) => ({
  position: 'sticky',
  top: rem(16),
  // The top bar and the gaps: on a small laptop the tag scrolls inside, so Save is never out of reach
  '& > form': { maxHeight: 'calc(100dvh - 96px)', overflowY: 'auto', scrollbarWidth: 'none' },
  [theme.breakpoints.down('lg')]: { display: 'none' },
}));

// ── The list ─────────────────────────────────────────────────────────────────

export const Tools = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(8),
  marginBottom: rem(12),
  color: muted(theme),
  fontSize: rem(16),
  fontWeight: Bold._600,
  '& > span': { flex: 1, minWidth: rem(70) },
}));

export const Sort = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(44),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(22),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : 'transparent',
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
  [theme.breakpoints.down('sm')]: { padding: `0 ${rem(11)}` },
}));

export const List = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  margin: 0,
  padding: rem(8),
  borderRadius: rem(28),
  backgroundColor: theme.palette.colors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 26px 44px -36px rgba(20,23,28,.5)',
}));

export const Line = styled(ButtonBase, hide$)<{ $on?: boolean; $new?: boolean }>(({ theme, $on, $new }) => ({
  width: '100%',
  minHeight: rem(74),
  justifyContent: 'flex-start',
  gap: rem(16),
  padding: `${rem(12)} ${rem(18)}`,
  borderRadius: rem(21),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  boxShadow: $on ? `inset 0 0 0 2px ${brandFocusColor(theme)}` : undefined,
  animation: $new ? `${glow} 1.8s ease-out` : undefined,
  transition: 'background-color .15s',
  '&:not(.still):hover': { backgroundColor: isDark(theme) ? 'rgba(255,255,255,.06)' : '#F4F6F1' },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
  '& .what': { flex: 1, minWidth: 0 },
  '& .what b': { display: 'block', fontSize: rem(18.5), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.03em', overflowWrap: 'anywhere' },
  '& .what small': { display: 'block', marginTop: rem(3), overflow: 'hidden', color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._500, textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& .price': { flex: 'none', textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
  '& .price b': { display: 'block', fontSize: rem(23), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& .price small': { display: 'block', marginTop: rem(3), color: muted(theme), fontSize: rem(15), fontWeight: Bold._500 },
  [theme.breakpoints.down('sm')]: { gap: rem(12), padding: `${rem(12)} ${rem(12)}`, '& .what b': { fontSize: rem(17.5) }, '& .price b': { fontSize: rem(21) } },
  ...calm,
}));

// ── The price tag ────────────────────────────────────────────────────────────

export const Tag = styled('form')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(18),
  padding: rem(26),
  '& > *': { flexShrink: 0 },
  borderRadius: rem(32),
  background: NIGHT,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 40px 60px -42px rgba(20,23,28,.85)',
  [theme.breakpoints.down('sm')]: { padding: `${rem(22)} ${rem(18)} ${rem(20)}` },
}));

export const TagHead = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: rem(10),
  minHeight: rem(44),
  '& h2': { flex: 1, margin: 0, fontSize: rem(21), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
});

export const Big = styled(Box)({
  '& output': { display: 'block', overflowWrap: 'anywhere', color: '#B7F25A', fontSize: rem(56), lineHeight: 1, fontWeight: Bold._700, letterSpacing: '-0.065em', fontVariantNumeric: 'tabular-nums' },
  '& output.long': { fontSize: rem(36) },
  '& output.none': { color: '#7D878E' },
  '& p': { margin: `${rem(10)} 0 0`, color: ON_DARK, fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._500 },
});

export const Ask = styled('label')({
  display: 'block',
  color: ON_DARK,
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '& > span:first-of-type': { display: 'block', marginBottom: rem(7) },
});

export const Field = styled(InputBase)({
  width: '100%',
  minHeight: rem(52),
  padding: `0 ${rem(16)}`,
  gap: rem(8),
  borderRadius: rem(16),
  backgroundColor: floowColors.white,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._600,
  '&.price': { fontSize: rem(22), fontWeight: Bold._700, letterSpacing: '-0.03em' },
  '&.MuiInputBase-multiline': { padding: `${rem(13)} ${rem(16)}` },
  '& input, & textarea': { padding: 0 },
  '& input::placeholder, & textarea::placeholder': { color: '#646C71', opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 3px ${LIME}` },
});

export const Rates = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(7) });
export const Rate = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  minWidth: rem(58),
  minHeight: rem(48),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(15),
  backgroundColor: $on ? floowColors.white : 'rgba(255,255,255,.1)',
  color: $on ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  '&:hover': { backgroundColor: $on ? floowColors.white : 'rgba(255,255,255,.17)' },
  ...limeFocus,
}));

export const Two = styled(Box)({ display: 'grid', gridTemplateColumns: `${rem(108)} minmax(0, 1fr)`, gap: rem(10) });

export const Problem = styled('p')({ margin: 0, color: '#FFB1A8', fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._600 });

export const Glass = styled(ButtonBase)({
  minHeight: rem(46),
  gap: rem(7),
  padding: `0 ${rem(15)}`,
  borderRadius: rem(15),
  backgroundColor: 'rgba(255,255,255,.1)',
  color: floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._600,
  '&:hover': { backgroundColor: 'rgba(255,255,255,.17)' },
  '&.round': { width: rem(44), minHeight: rem(44), padding: 0, borderRadius: '50%' },
  '&.link': { alignSelf: 'flex-start', padding: `0 ${rem(4)}`, backgroundColor: 'transparent', textDecoration: 'underline', textUnderlineOffset: rem(4) },
  ...limeFocus,
});

export const Save = styled(ButtonBase)({
  width: '100%',
  minHeight: rem(58),
  borderRadius: rem(19),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._700,
  letterSpacing: '-0.025em',
  '&:hover': { filter: 'brightness(1.06)' },
  '&[aria-disabled="true"]': { opacity: 0.65 },
  '&:focus-visible': { outline: `3px solid ${floowColors.white}`, outlineOffset: 2 },
});

export const Extra = styled(Box)({ display: 'flex', gap: rem(8), '& > button': { flex: 1 } });
