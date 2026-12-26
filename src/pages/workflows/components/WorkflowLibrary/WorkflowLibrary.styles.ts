import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** The wheels stay on dark in both modes */
const SHOWROOM = 'radial-gradient(90% 130% at 50% -30%, #3A424B 0, #1B2026 46%, #111418 100%)';
const ON_DARK_MUTED = '#A9B4BC';

// How much room this page has, whether the menu is open or not
const WIDE = '@container (min-width: 760px)';
const SNUG = '@container (min-width: 760px) and (max-width: 1060px)';
const NARROW = '@container (max-width: 759.98px)';
const PHONE = '@container (max-width: 560px)';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none' } };
const turnIn = keyframes`from { opacity: .2; transform: rotate(-110deg); } to { opacity: 1; transform: none; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`;

export const Around = styled(Box)({ containerType: 'inline-size' });
export const Columns = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateAreas: '"head" "find" "look" "list"',
  [WIDE]: { gridTemplateColumns: 'clamp(280px, 33%, 370px) minmax(0, 1fr)', gridTemplateRows: 'auto auto 1fr', gridTemplateAreas: '"head look" "find look" "list look"', columnGap: rem(24) },
});

export const Head = styled('header')(({ theme }) => ({
  gridArea: 'head',
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  marginBottom: rem(20),
  padding: `0 ${rem(4)}`,
  '& h1': { flex: 1, margin: 0, color: theme.palette.text.primary, fontSize: rem(40), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  [theme.breakpoints.down('sm')]: { marginBottom: rem(16), '& h1': { fontSize: rem(32) } },
}));
export const Plus = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(56),
  height: rem(56),
  borderRadius: '50%',
  backgroundColor: isDark(theme) ? LIME : INK,
  color: isDark(theme) ? INK : LIME,
  '& svg': { fontSize: rem(30) },
  ...focus(theme),
  [theme.breakpoints.down('sm')]: { width: rem(52), height: rem(52) },
}));
export const Find = styled(InputBase)(({ theme }) => ({
  gridArea: 'find',
  minHeight: rem(54),
  gap: rem(9),
  marginBottom: rem(14),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(19),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  '& input': { padding: 0 },
  '& input::placeholder': { color: muted(theme), opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));

// ── The names ────────────────────────────────────────────────────────────────

export const List = styled('nav')(({ theme }) => ({
  gridArea: 'list',
  display: 'grid',
  alignContent: 'start',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(8),
  minWidth: 0,
  '& h2': { margin: `${rem(18)} ${rem(6)} ${rem(4)}`, color: theme.palette.text.primary, fontSize: rem(21), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  [WIDE]: { '& h2': { display: 'none' } },
}));
export const Row = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  justifyContent: 'flex-start',
  gap: rem(16),
  padding: `${rem(12)} ${rem(18)} ${rem(12)} ${rem(12)}`,
  borderRadius: rem(26),
  backgroundColor: $on ? theme.palette.colors.white : 'transparent',
  color: theme.palette.text.primary,
  boxShadow: $on ? `0 0 0 2px ${theme.palette.text.primary}, 0 26px 36px -28px rgba(20,23,28,.6)` : undefined,
  fontFamily: 'inherit',
  textAlign: 'left',
  transition: 'background-color .15s',
  '& .wheel': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(76), height: rem(76), borderRadius: rem(21), background: SHOWROOM },
  '& .words': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(19), lineHeight: 1.18, fontWeight: Bold._700, letterSpacing: '-0.035em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(4), color: muted(theme), fontSize: rem(16), fontWeight: Bold._600 },
  '&:hover': { backgroundColor: $on ? theme.palette.colors.white : isDark(theme) ? 'rgba(255,255,255,.06)' : '#EEF1EA' },
  ...focus(theme),
  // The picked one is already shown above the list
  [NARROW]: $on ? { display: 'none' } : { backgroundColor: theme.palette.colors.white, boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 24px 34px -30px rgba(20,23,28,.55)' },
}));

// ── Inside the picked one ────────────────────────────────────────────────────

export const Look = styled('section')(({ theme }) => ({
  gridArea: 'look',
  scrollMarginTop: rem(64),
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  padding: `${rem(36)} ${rem(36)} ${rem(32)}`,
  borderRadius: rem(40),
  background: SHOWROOM,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : undefined,
  overflow: 'hidden',
  '& > h2': { margin: 0, fontSize: rem(34), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& > p': { margin: `${rem(8)} 0 0`, color: ON_DARK_MUTED, fontSize: rem(17), lineHeight: 1.4, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  // Stays in view while a long list of names scrolls
  [WIDE]: { position: 'sticky', top: rem(16), alignSelf: 'start', minHeight: rem(600), maxHeight: 'calc(100dvh - 90px)' },
  [PHONE]: { padding: `${rem(24)} ${rem(18)} ${rem(18)}`, borderRadius: rem(34), '& > h2': { fontSize: rem(25) }, '& > p': { fontSize: rem(16) } },
}));

export const Inside = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  // "safe", so the top of a tall list can still be reached
  alignContent: 'safe center',
  justifyContent: 'center',
  gap: `${rem(18)} ${rem(34)}`,
  flex: '1 1 auto',
  minHeight: 0,
  overflowY: 'auto',
  scrollbarWidth: 'thin',
  scrollbarColor: 'rgba(255,255,255,.28) transparent',
  marginTop: rem(24),
  '& ol': { flex: '1 1 230px', minWidth: 0, alignSelf: 'center', margin: 0, padding: 0, listStyle: 'none', animation: `${rise} .35s ease-out`, ...calm },
  '& li': { display: 'flex', alignItems: 'center', gap: rem(13), minHeight: rem(44), padding: `${rem(4)} ${rem(8)}`, borderRadius: rem(12), fontSize: rem(17.5), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.02em' },
  '& li span': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
  '& li i': { flex: 'none', minWidth: rem(22), color: ON_DARK_MUTED, fontStyle: 'normal' },
  '& li:first-of-type i': { color: LIME },
  '& li small': { flex: 'none', maxWidth: '45%', color: ON_DARK_MUTED, fontSize: rem(15.5), fontWeight: Bold._600, letterSpacing: 0, textAlign: 'right' },
  '& li.found': { backgroundColor: LIME, color: INK, '& i, & small': { color: INK } },
  [PHONE]: { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'center', marginTop: rem(18), '& ol': { flex: 'none', width: '100%' }, '& li': { minHeight: rem(42), fontSize: rem(16.5) } },
});

export const Big = styled(Box)({
  // Beside a long list of steps, the wheel stays in view
  position: 'sticky',
  top: 0,
  flex: '0 1 316px',
  width: rem(316),
  maxWidth: '100%',
  '& svg': { width: '100%', height: 'auto' },
  '& > span': { position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', textAlign: 'center' },
  '& b': { color: LIME, fontSize: rem(42), lineHeight: 1, fontWeight: Bold._600, letterSpacing: '-0.06em' },
  '& small': { marginTop: rem(8), color: ON_DARK_MUTED, fontSize: rem(17), fontWeight: Bold._600 },
  // Here the steps go below the wheel, so it leaves them more room
  [SNUG]: { position: 'relative', flex: 'none', width: rem(230), '& b': { fontSize: rem(32) }, '& small': { fontSize: rem(16) } },
  [PHONE]: { position: 'relative', flex: 'none', width: rem(222), '& b': { fontSize: rem(30) }, '& small': { fontSize: rem(15.5) } },
});

export const Ring = styled('svg', hide$)<{ $turns: boolean }>(({ $turns }) => ({
  display: 'block',
  animation: $turns ? `${turnIn} .75s cubic-bezier(.2, 1.1, .4, 1)` : undefined,
  '& circle': { stroke: '#F1F3EE' },
  '& .first': { stroke: LIME },
  '& .any': { stroke: '#4A555F' },
  '& .none': { stroke: '#4A555F', strokeDasharray: '1.6 1.7' },
  ...calm,
}));

export const Acts = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(9), flex: 'none', marginTop: rem(26), [PHONE]: { marginTop: rem(20) } });
export const Open = styled(ButtonBase)({
  flex: '2 1 200px',
  minHeight: rem(58),
  padding: `0 ${rem(24)}`,
  borderRadius: rem(20),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._700,
  '&:hover': { filter: 'brightness(1.05)' },
  ...limeFocus,
  [PHONE]: { flex: '1 0 100%' },
});
export const Glass = styled(ButtonBase)({
  flex: '1 1 100px',
  minHeight: rem(58),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(20),
  backgroundColor: 'rgba(255,255,255,.11)',
  color: floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  '&:hover': { backgroundColor: 'rgba(255,255,255,.17)' },
  '&.Mui-disabled': { opacity: 0.5 },
  ...limeFocus,
});

export const menuPaper = (theme: Theme) => ({
  minWidth: rem(230),
  marginTop: rem(-8),
  padding: `0 ${rem(6)}`,
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: 'none',
  boxShadow: `0 0 0 1px ${line(theme)}, 0 30px 50px -18px rgba(20,23,28,.5)`,
  '& .MuiMenuItem-root': { minHeight: rem(50), borderRadius: rem(14), color: theme.palette.text.primary, fontSize: rem(17), fontWeight: Bold._700 },
  '& .danger': { color: isDark(theme) ? '#FF9A8F' : '#B42318' },
});
