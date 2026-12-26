import { Box, ButtonBase, Dialog, Drawer, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../../theme/brandSurfaces';
import { floowColors } from '../../../../../theme/colors';
import { Page as BasePage, Tab as BaseTab, Tabs as BaseTabs, muted } from '../../../../jobs/components/JobOverview/JobOverview.styles';
import type { CardKey } from './company';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };

/** Paper, words, and the colour that stands out on each card */
const look = (theme: Theme, card: CardKey) =>
  ({
    reach: { back: isDark(theme) ? '#0E1114' : INK, front: floowColors.white, accent: LIME, onAccent: INK, quiet: 'rgba(255,255,255,.14)', soft: '#C9CECB' },
    pay: { back: LIME, front: INK, accent: INK, onAccent: floowColors.white, quiet: 'rgba(20,23,28,.1)', soft: '#2F3A12' },
    visit: { back: '#CFE0C2', front: INK, accent: INK, onAccent: floowColors.white, quiet: 'rgba(20,23,28,.1)', soft: '#3A4436' },
    web: { back: theme.palette.colors.white, front: theme.palette.text.primary, accent: isDark(theme) ? LIME : INK, onAccent: isDark(theme) ? INK : floowColors.white, quiet: alpha(theme.palette.text.primary, 0.08), soft: muted(theme) },
  })[card];

export const Page = styled(BasePage)({ maxWidth: rem(1180) });
export const Title = styled('h1')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: rem(36),
  lineHeight: 1.12,
  fontWeight: Bold._700,
  letterSpacing: '-0.045em',
  [theme.breakpoints.down('sm')]: { fontSize: rem(29) },
}));
export const Tabs = styled(BaseTabs)(({ theme }) => ({ margin: `${rem(14)} 0 ${rem(28)}`, [theme.breakpoints.down('sm')]: { margin: `${rem(8)} 0 ${rem(18)}`, overflowX: 'auto', scrollbarWidth: 'none' } }));
export const Tab = styled(BaseTab)(({ theme }) => ({ flex: 'none', [theme.breakpoints.down('sm')]: { padding: `${rem(3)} ${rem(6)} 0` } }));

export const Layout = styled(Box, { shouldForwardProp: (p) => p !== '$form' })<{ $form: boolean }>(({ theme, $form }) => ({
  display: 'grid',
  gridTemplateColumns: $form ? 'minmax(0, 1.2fr) minmax(0, 1fr)' : `minmax(0, ${rem(720)})`,
  gap: rem(44),
  alignItems: 'start',
  [theme.breakpoints.down('lg')]: { gap: rem(28) },
}));

// ── The cards ────────────────────────────────────────────────────────────────
const LAP = 28;

export const Card = styled('section', { shouldForwardProp: (p) => p !== '$card' })<{ $card: CardKey }>(({ theme, $card }) => {
  const { back, front } = look(theme, $card);
  return {
    position: 'relative',
    borderRadius: rem(28),
    backgroundColor: back,
    // A little light from the corner, so the dark card isn't a flat block
    ...($card === 'reach' && { backgroundImage: `radial-gradient(120% 90% at 100% 0%, ${alpha(LIME, 0.16)} 0%, transparent 55%)` }),
    color: front,
    boxShadow: `0 -8px 22px -14px rgba(20,23,28,.45)${$card === 'web' || isDark(theme) ? `, 0 0 0 1px ${alpha(theme.palette.text.primary, 0.1)}` : ''}`,
    overflow: 'hidden',
    '&:not(:first-of-type)': { marginTop: rem(-LAP) },
    // The next card lies over the last bit of this one
    '&:not(:last-of-type)': { paddingBottom: rem(LAP), borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    [theme.breakpoints.down('sm')]: { borderRadius: rem(24) },
  };
});
export const CardTop = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$card' })<{ $card: CardKey }>(({ theme, $card }) => ({
  width: '100%',
  minHeight: rem(88),
  padding: `${rem(16)} ${rem(28)}`,
  justifyContent: 'flex-start',
  gap: rem(16),
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'left',
  '& > svg': { flex: 'none', fontSize: rem(26), opacity: 0.7, transition: 'transform .2s' },
  '&[aria-expanded="true"]': { cursor: 'default' },
  '&:hover > svg': { transform: `translateY(${rem(2)})` },
  '&:focus-visible': { outline: `3px solid ${look(theme, $card).accent}`, outlineOffset: -6, borderRadius: rem(24) },
  [theme.breakpoints.down('sm')]: { minHeight: rem(80), padding: `${rem(14)} ${rem(18)}`, gap: rem(13) },
}));
export const CardIcon = styled('span', { shouldForwardProp: (p) => p !== '$card' })<{ $card: CardKey }>(({ theme, $card }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  width: rem(46),
  height: rem(46),
  borderRadius: rem(15),
  backgroundColor: look(theme, $card).quiet,
  color: look(theme, $card).accent,
  '& svg': { fontSize: rem(24) },
  [theme.breakpoints.down('sm')]: { width: rem(42), height: rem(42), borderRadius: rem(13) },
}));
export const CardWords = styled('span')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  '& h2': { margin: 0, fontSize: rem(19), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.02em' },
  '& span': { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: rem(15.5), lineHeight: 1.4, fontWeight: Bold._500, opacity: 0.86 },
  [theme.breakpoints.down('sm')]: { '& h2': { fontSize: rem(17.5) }, '& span': { fontSize: rem(15), whiteSpace: 'normal', lineHeight: 1.3 } },
}));
/** Looks like a button, but the whole card is the button */
export const Todo = styled('span', { shouldForwardProp: (p) => p !== '$card' })<{ $card: CardKey }>(({ theme, $card }) => ({
  flex: 'none',
  padding: `${rem(10)} ${rem(18)}`,
  borderRadius: rem(12),
  backgroundColor: look(theme, $card).accent,
  color: look(theme, $card).onAccent,
  fontSize: rem(15.5),
  lineHeight: 1.25,
  fontWeight: Bold._700,
  [theme.breakpoints.down('sm')]: { padding: `${rem(9)} ${rem(15)}` },
}));
/** Opens from its real height, so the cards slide instead of jump */
export const Slide = styled('div', { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ $open }) => ({
  display: 'grid',
  gridTemplateRows: $open ? '1fr' : '0fr',
  visibility: $open ? 'visible' : 'hidden',
  transition: 'grid-template-rows .36s cubic-bezier(.3,.9,.3,1), visibility .36s',
  '& > div': { minHeight: 0, overflow: 'hidden' },
  ...calm,
}));
export const Face = styled('div', { shouldForwardProp: (p) => p !== '$card' })<{ $card: CardKey }>(({ theme, $card }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: rem($card === 'visit' ? 276 : 0),
  boxSizing: 'border-box',
  padding: `${rem($card === 'visit' ? 0 : 6)} ${rem(28)} ${rem(28)}`,
  '& .soft': { color: look(theme, $card).soft },
  '& .accent': { color: look(theme, $card).accent },
  [theme.breakpoints.down('sm')]: { minHeight: rem($card === 'visit' ? 252 : 0), padding: `${rem($card === 'visit' ? 0 : 4)} ${rem(20)} ${rem(20)}` },
}));
/** The big words */
export const Big = styled('b', { shouldForwardProp: (p) => p !== '$size' })<{ $size: 'name' | 'number' | 'text' }>(({ theme, $size }) => ({
  display: 'block',
  fontSize: rem({ name: 37, number: 50, text: 26 }[$size]),
  lineHeight: $size === 'text' ? 1.25 : 1.08,
  fontWeight: Bold._700,
  letterSpacing: $size === 'number' ? '-0.01em' : '-0.045em',
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
  [theme.breakpoints.down('lg')]: { fontSize: rem({ name: 31, number: 40, text: 23 }[$size]) },
  [theme.breakpoints.down('sm')]: { fontSize: rem({ name: 27, number: 36, text: 21 }[$size]) },
}));
export const Line = styled('p')({ margin: `${rem(7)} 0 0`, fontSize: rem(16.5), lineHeight: 1.4, fontWeight: Bold._500, overflowWrap: 'anywhere' });
export const Strong = styled(Line)({ fontWeight: Bold._600 });
export const Ways = styled(Box)({ display: 'grid', gap: rem(8) });
export const WayButton = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(54),
  padding: `${rem(8)} ${rem(16)}`,
  justifyContent: 'flex-start',
  gap: rem(14),
  borderRadius: rem(15),
  backgroundColor: 'rgba(255,255,255,.08)',
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'left',
  transition: 'background-color .15s',
  '& > b': { flex: 1, minWidth: 0, fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.01em', overflowWrap: 'anywhere' },
  '& > svg': { flex: 'none', fontSize: rem(21), color: LIME },
  '& > svg:last-of-type': { fontSize: rem(19), color: 'inherit', opacity: 0.6 },
  '&:hover': { backgroundColor: 'rgba(255,255,255,.14)' },
  '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 2 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(8)} ${rem(14)}`, '& > b': { fontSize: rem(16.5) } },
}));
export const Foot = styled(Box)({ marginTop: 'auto', paddingTop: rem(20) });
export const Person = styled(Box)({ display: 'flex', gap: rem(16), '& > div': { flex: 1, minWidth: 0 } });
export const Logo = styled('img')({ display: 'block', width: rem(52), height: rem(52), marginBottom: rem(12), borderRadius: rem(14), objectFit: 'cover', backgroundColor: floowColors.white });
export const Facts = styled('dl')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: `${rem(8)} ${rem(36)}`,
  margin: 0,
  '& > div': { minWidth: 0 },
  '& dt': { fontSize: rem(15), fontWeight: Bold._600, color: look(theme, 'pay').soft },
  '& dd': { margin: 0, fontSize: rem(19), lineHeight: 1.35, fontWeight: Bold._700, letterSpacing: '-0.015em', overflowWrap: 'anywhere' },
  [theme.breakpoints.down('sm')]: { gap: `${rem(8)} ${rem(24)}`, '& dd': { fontSize: rem(17) } },
}));
export const MapBox = styled(Box)(({ theme }) => ({ flex: 1, minHeight: rem(150), margin: `0 ${rem(-28)}`, backgroundColor: '#BDD2AE', pointerEvents: 'none', [theme.breakpoints.down('sm')]: { minHeight: rem(120), margin: `0 ${rem(-20)}` } }));

export const CodeButton = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  alignSelf: 'flex-start',
  width: rem(122),
  padding: `${rem(9)} ${rem(9)} ${rem(7)}`,
  flexDirection: 'column',
  gap: rem(5),
  fontFamily: 'inherit',
  borderRadius: rem(16),
  backgroundColor: floowColors.white,
  color: INK,
  '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 3 },
  '& svg': { display: 'block', width: '100%', height: 'auto' },
  '& > span:not(.MuiTouchRipple-root)': { fontSize: rem(13.5), lineHeight: 1.3, fontWeight: Bold._700 },
  [theme.breakpoints.down('lg')]: { width: rem(112) },
  [theme.breakpoints.down('sm')]: { width: rem(100), padding: `${rem(7)} ${rem(7)} ${rem(6)}`, borderRadius: rem(14) },
}));
export const ScanWindow = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': { width: rem(400), maxWidth: 'calc(100% - 28px)', margin: rem(14), padding: rem(24), borderRadius: rem(28), backgroundImage: 'none', backgroundColor: theme.palette.colors.white, color: theme.palette.text.primary, fontFamily: theme.typography.fontFamily, textAlign: 'center' },
  '& svg': { display: 'block', width: '100%', boxSizing: 'border-box', padding: rem(16), borderRadius: rem(20), backgroundColor: floowColors.white, color: INK },
  '& h2': { margin: `${rem(18)} 0 0`, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& p': { margin: `${rem(6)} 0 ${rem(20)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._500 },
}));

export const Actions = styled(Box)(({ theme }) => ({ display: 'flex', gap: rem(8), padding: `0 ${rem(28)} ${rem(28)}`, '& > button:first-of-type': { flex: 1 }, [theme.breakpoints.down('sm')]: { padding: `0 ${rem(20)} ${rem(20)}` } }));
export const CardButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$card' && p !== '$main' })<{ $card: CardKey; $main?: boolean }>(({ theme, $card, $main }) => {
  const { accent, onAccent, quiet, front } = look(theme, $card);
  return {
    minHeight: rem(54),
    padding: `0 ${rem(18)}`,
    gap: rem(9),
    '& svg': { fontSize: rem(20) },
    borderRadius: rem(14),
    backgroundColor: $main ? accent : quiet,
    color: $main ? onAccent : front,
    fontFamily: 'inherit',
    fontSize: rem(16.5),
    fontWeight: Bold._700,
    '&.Mui-disabled': { opacity: 0.5 },
    '&:focus-visible': { outline: `3px solid ${accent}`, outlineOffset: 2 },
  };
});
/** The switch for the web page, with what it's doing now */
export const SwitchRow = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(58),
  padding: `${rem(8)} ${rem(16)}`,
  justifyContent: 'flex-start',
  gap: rem(14),
  borderRadius: rem(15),
  backgroundColor: alpha(theme.palette.text.primary, 0.07),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  textAlign: 'left',
  '& > span': { flex: 1 },
  '&.Mui-disabled': { opacity: 0.6 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
export const Knob = styled('i', { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ $on }) => ({
  flex: 'none',
  width: rem(52),
  height: rem(30),
  boxSizing: 'border-box',
  padding: rem(3),
  borderRadius: rem(15),
  backgroundColor: $on ? '#4D7C0F' : '#7B8388',
  transition: 'background-color .2s',
  '&::before': { content: '""', display: 'block', width: rem(24), height: rem(24), borderRadius: '50%', backgroundColor: floowColors.white, boxShadow: '0 1px 3px rgba(0,0,0,.35)', transform: $on ? `translateX(${rem(22)})` : 'none', transition: 'transform .2s' },
}));

/** Photos of finished jobs, side by side */
export const Photos = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: rem(8), marginTop: rem(16), '& img': { display: 'block', width: '100%', aspectRatio: '1', borderRadius: rem(12), objectFit: 'cover' } });
export const Proofs = styled(Box)(({ theme }) => ({ marginBottom: rem(20), borderBottom: `1px solid ${theme.palette.divider}` }));
/** Case studies and certificates: how many, and a way to add one */
export const ProofRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  minHeight: rem(70),
  borderTop: `1px solid ${theme.palette.divider}`,
  '& > div': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(16.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.015em' },
  '& span': { display: 'block', color: muted(theme), fontSize: rem(15), lineHeight: 1.4, fontWeight: Bold._500 },
  '& em': { color: isDark(theme) ? '#F6C56B' : '#8A4B00', fontStyle: 'normal', fontWeight: Bold._600 },
}));

// ── The boxes ────────────────────────────────────────────────────────────────
export const Form = styled('form')(({ theme }) => ({
  paddingTop: rem(8),
  color: theme.palette.text.primary,
  '& > h2': { margin: 0, fontSize: rem(24), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > p': { margin: `${rem(4)} 0 ${rem(20)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._500 },
}));
export const Boxes = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: `${rem(15)} ${rem(12)}`, alignItems: 'start' });
export const BoxLabel = styled('label', { shouldForwardProp: (p) => p !== '$half' })<{ $half?: boolean }>(({ theme, $half }) => ({
  gridColumn: $half ? 'span 1' : '1 / -1',
  minWidth: 0,
  display: 'grid',
  gap: rem(6),
  color: theme.palette.text.primary,
  fontSize: rem(15),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  '& em': { color: isDark(theme) ? '#FF9A8F' : '#B42318', fontStyle: 'normal' },
  '& input, & select, & textarea': { fontFamily: 'inherit', fontSize: rem(16.5), '&[aria-invalid="true"]': { boxShadow: `0 0 0 2px ${isDark(theme) ? '#FF9A8F' : '#B42318'}` } },
}));
export const LogoRow = styled(Box)(({ theme }) => ({ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: rem(16), color: muted(theme), fontSize: rem(15.5), fontWeight: Bold._500 }));
export const MoreButton = styled(ButtonBase)(({ theme }) => ({
  gridColumn: '1 / -1',
  justifySelf: 'start',
  minHeight: rem(44),
  borderRadius: rem(8),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  textDecoration: 'underline',
  textUnderlineOffset: rem(4),
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
export const FormActions = styled(Box)({ display: 'flex', gap: rem(8), marginTop: rem(22), '& > button': { minHeight: rem(54), fontSize: rem(17), borderRadius: rem(14) }, '& > .wide': { flex: 1 } });
export const SendButton = styled(ButtonBase)(({ theme }) => ({
  gap: rem(10),
  padding: `0 ${rem(20)}`,
  backgroundColor: isDark(theme) ? floowColors.white : INK,
  color: isDark(theme) ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontWeight: Bold._700,
  '&.Mui-disabled': { opacity: 0.45 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
export const Hint = styled('p')(({ theme }) => ({ margin: `${rem(12)} 0 0`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500 }));

export const Sheet = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    width: '100%',
    maxWidth: rem(640),
    maxHeight: '92%',
    boxSizing: 'border-box',
    margin: '0 auto',
    padding: `${rem(20)} ${rem(20)} calc(${rem(20)} + env(safe-area-inset-bottom))`,
    borderRadius: `${rem(26)} ${rem(26)} 0 0`,
    backgroundColor: theme.palette.colors.white,
    backgroundImage: 'none',
    color: theme.palette.text.primary,
    fontFamily: theme.typography.fontFamily,
  },
}));
export const Close = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  top: rem(16),
  right: rem(16),
  zIndex: 1,
  width: rem(46),
  height: rem(46),
  borderRadius: '50%',
  backgroundColor: alpha(theme.palette.text.primary, 0.07),
  color: theme.palette.text.primary,
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
export const Trouble = styled(Box)(({ theme }) => ({ padding: `${rem(60)} ${rem(20)}`, textAlign: 'center', '& h2': { margin: 0, fontSize: rem(21), fontWeight: Bold._700 }, '& p': { margin: `${rem(6)} 0 ${rem(18)}`, color: muted(theme), fontSize: rem(16) } }));
