import { Box, ButtonBase, Drawer, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card, muted } from '../JobOverview/JobOverview.styles';
import type { StepTone } from '../JobOverview/jobRules';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const focusRing = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const strong = (theme: Theme) => (isDark(theme) ? { back: LIME, front: INK } : { back: INK, front: floowColors.white });
const tones = (theme: Theme): Record<StepTone, string> =>
  isDark(theme) ? { late: '#FF9A8F', soon: '#F6C56B', plain: muted(theme) } : { late: '#B42318', soon: '#8A4B00', plain: muted(theme) };
const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

// ── Top ──
export const Top = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  '& h1': { marginRight: rem(8) },
  '& > button': { flex: 'none', minHeight: rem(48) },
  [theme.breakpoints.down('sm')]: { flexWrap: 'wrap', gap: rem(10), '& h1': { flex: 1, fontSize: rem(28) } },
}));
export const SearchBox = styled('label')(({ theme }) => ({
  position: 'relative',
  flex: 1,
  minWidth: 0,
  '& > svg': { position: 'absolute', left: rem(14), top: rem(12), color: muted(theme), pointerEvents: 'none' },
  '& > input': { paddingLeft: rem(46) },
  [theme.breakpoints.down('sm')]: { flex: '1 0 100%', order: 1 },
}));
export const TabRow = styled('nav')(({ theme }) => ({
  display: 'flex',
  marginTop: rem(18),
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('sm')]: { marginTop: rem(8), overflowX: 'auto', scrollbarWidth: 'none' },
}));
export const TabButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 'none',
  minHeight: rem(48),
  marginBottom: -1,
  padding: `${rem(3)} ${rem(14)} 0`,
  borderBottom: `3px solid ${$on ? LIME : 'transparent'}`,
  color: $on ? theme.palette.text.primary : muted(theme),
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  ...focusRing(theme),
  [theme.breakpoints.down('sm')]: { padding: `${rem(3)} ${rem(9)} 0` },
}));
export const FilterButton = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  gap: rem(7),
  minHeight: rem(46),
  marginLeft: 'auto',
  padding: `0 ${rem(10)}`,
  borderRadius: rem(10),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '& i': { display: 'grid', placeItems: 'center', minWidth: rem(22), height: rem(22), borderRadius: rem(11), backgroundColor: LIME, color: INK, fontSize: rem(13), fontStyle: 'normal', fontWeight: Bold._700 },
  ...focusRing(theme),
}));
export const Chips = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginTop: rem(14) });
export const Chip = styled(ButtonBase)(({ theme }) => ({
  gap: rem(6),
  maxWidth: '100%',
  minHeight: rem(40),
  padding: `0 ${rem(10)} 0 ${rem(14)}`,
  borderRadius: rem(11),
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.18)}`,
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  '& span': { ...cut, minWidth: 0 },
  '& svg': { flex: 'none', fontSize: rem(18), color: muted(theme) },
  ...focusRing(theme),
}));

export const Counts = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: rem(12),
  marginTop: rem(18),
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(8), marginTop: rem(14) },
}));
export const CountButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' && p !== '$tone' })<{ $on: boolean; $tone: StepTone }>(({ theme, $on, $tone }) => ({
  justifyContent: 'flex-start',
  gap: rem(12),
  minHeight: rem(68),
  padding: `${rem(8)} ${rem(17)}`,
  borderRadius: rem(16),
  boxShadow: `0 0 0 1px ${$on && !isDark(theme) ? INK : $on ? LIME : alpha(theme.palette.text.primary, 0.1)}`,
  backgroundColor: $on ? INK : theme.palette.colors.white,
  color: $on ? floowColors.white : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  lineHeight: 1.25,
  fontWeight: Bold._600,
  textAlign: 'left',
  '& b': { flex: 'none', minWidth: rem(16), color: $on ? LIME : $tone === 'plain' ? 'inherit' : tones(theme)[$tone], fontSize: rem(28), lineHeight: 1, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  ...focusRing(theme),
  [theme.breakpoints.down('sm')]: { minHeight: rem(56), padding: `${rem(6)} ${rem(13)}`, gap: rem(9), fontSize: rem(15), '& b': { fontSize: rem(22) } },
}));

export const Summary = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  minHeight: rem(44),
  margin: `${rem(14)} ${rem(2)} ${rem(6)}`,
  color: muted(theme),
  fontSize: rem(15.5),
  fontWeight: Bold._500,
  '& h2': { flex: 1, margin: 0, color: theme.palette.text.primary, fontSize: rem(20), fontWeight: Bold._700, letterSpacing: '-0.02em' },
  '& b': { color: theme.palette.text.primary, fontWeight: Bold._700 },
}));
/** Cards or table, on a phone */
export const Look = styled(Box)(({ theme }) => ({ display: 'flex', padding: rem(3), borderRadius: rem(12), backgroundColor: alpha(theme.palette.text.primary, 0.08) }));
export const LookButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(40),
  padding: `0 ${rem(13)}`,
  borderRadius: rem(10),
  backgroundColor: $on ? theme.palette.colors.white : 'transparent',
  boxShadow: $on ? '0 1px 3px rgba(20,23,28,.18)' : 'none',
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  ...focusRing(theme),
}));

// ── Table ──
const FULL = `${rem(24)} ${rem(62)} minmax(0, 1.2fr) minmax(0, 1.15fr) minmax(0, 1.2fr) minmax(0, 1.35fr) ${rem(62)} ${rem(98)}`;
const TIGHT = `${rem(24)} ${rem(54)} minmax(0, 1.05fr) minmax(0, 1.15fr) minmax(0, 1.2fr) ${rem(52)} ${rem(90)}`;
/** Below this the template goes under the address, so nothing is left out */
const NARROW = '@container jobs (max-width: 940px)';

export const Sheet = styled(Card, { shouldForwardProp: (p) => p !== '$busy' })<{ $busy: boolean }>(({ $busy }) => ({ containerType: 'inline-size', containerName: 'jobs', opacity: $busy ? 0.6 : 1, transition: 'opacity .15s' }));
/** On a phone or small tablet the table keeps its full width and moves sideways, with the customer always in view */
export const Slide = styled(Box)(({ theme }) => ({ [theme.breakpoints.down('md')]: { overflowX: 'auto', borderRadius: 'inherit', '& > div': { width: rem(980) }, '& .pin': { position: 'sticky', left: 0, zIndex: 1, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', marginLeft: rem(-10), paddingLeft: rem(10), background: 'inherit', '& > small': { maxWidth: '100%' } } } }));

/** A colour laid over the paper: solid, so what slides under a pinned cell stays hidden */
const tint = (theme: Theme, color: string) => ({ backgroundColor: theme.palette.colors.white, backgroundImage: `linear-gradient(${color}, ${color})` });
const line = (theme: Theme) => ({
  display: 'grid',
  gridTemplateColumns: FULL,
  columnGap: rem(16),
  alignItems: 'center',
  paddingLeft: rem(18),
  paddingRight: rem(18),
  [theme.breakpoints.up('md')]: { [NARROW]: { gridTemplateColumns: TIGHT, columnGap: rem(13), paddingLeft: rem(14), paddingRight: rem(14), '& .work': { display: 'none' } } },
});
export const HeadRow = styled(Box)(({ theme }) => ({
  ...line(theme),
  minHeight: rem(48),
  borderRadius: `${rem(20)} ${rem(20)} 0 0`,
  ...tint(theme, isDark(theme) ? 'rgba(255,255,255,.05)' : '#F7F8F6'),
  color: muted(theme),
  fontSize: rem(14.5),
  fontWeight: Bold._600,
}));
export const HeadButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' && p !== '$up' && p !== '$end' })<{ $on: boolean; $up: boolean; $end?: boolean }>(({ theme, $on, $up, $end }) => ({
  justifyContent: $end ? 'flex-end' : 'flex-start',
  minWidth: 0,
  minHeight: rem(44),
  color: $on ? theme.palette.text.primary : 'inherit',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  fontWeight: 'inherit',
  whiteSpace: 'nowrap',
  '& span': cut,
  '& svg': { flex: 'none', fontSize: rem(19), transform: $up ? 'rotate(180deg)' : 'none', transition: 'transform .2s', ...($on ? {} : { display: 'none' }) },
  ...focusRing(theme),
}));

export const JobRow = styled(Box, { shouldForwardProp: (p) => p !== '$picked' && p !== '$marked' })<{ $picked: boolean; $marked: boolean }>(({ theme, $picked, $marked }) => ({
  ...line(theme),
  position: 'relative',
  rowGap: rem(8),
  minHeight: rem(74),
  paddingTop: rem(12),
  paddingBottom: rem(12),
  borderTop: `1px solid ${theme.palette.divider}`,
  ...tint(theme, $picked || $marked ? (isDark(theme) ? 'rgba(163,230,53,.12)' : '#F6FBE9') : 'transparent'),
  boxShadow: $marked ? `inset 4px 0 0 ${LIME}` : 'none',
  cursor: 'pointer',
  '&:last-of-type': { borderRadius: `0 0 ${rem(20)} ${rem(20)}` },
  ...(!$picked && !$marked && { '@media (hover: hover)': { '&:hover': tint(theme, isDark(theme) ? 'rgba(255,255,255,.05)' : '#FAFBF8') } }),
}));
export const Cell = styled('span', { shouldForwardProp: (p) => p !== '$end' && p !== '$tone' })<{ $end?: boolean; $tone?: StepTone }>(({ theme, $end, $tone = 'plain' }) => ({
  display: 'block',
  minWidth: 0,
  textAlign: $end ? 'right' : 'left',
  '& b, & small': { ...cut, display: 'block' },
  '& b': { color: theme.palette.text.primary, fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._600, letterSpacing: '-0.01em' },
  '& b i': { marginLeft: rem(7), color: muted(theme), fontStyle: 'normal', fontWeight: Bold._500 },
  '& small': { marginTop: rem(1), color: tones(theme)[$tone], fontSize: rem(14.5), lineHeight: 1.4, fontWeight: $tone === 'plain' ? Bold._500 : Bold._600 },
  '& .tight': { display: 'none' },
  [theme.breakpoints.up('md')]: { [NARROW]: { '& .tight': { display: 'block' } } },
}));
/** The name opens the job; the rest of the row does the same for a mouse or finger */
export const NameButton = styled(ButtonBase)(({ theme }) => ({ display: 'block', maxWidth: '100%', borderRadius: rem(6), fontFamily: 'inherit', textAlign: 'left', ...focusRing(theme) }));
export const StepCell = styled('span')({ display: 'flex', alignItems: 'center', gap: rem(11), minWidth: 0 });
export const Facts = styled('span')(({ theme }) => ({
  gridColumn: '3 / -1',
  display: 'flex',
  flexWrap: 'wrap',
  gap: `${rem(2)} ${rem(16)}`,
  padding: `${rem(7)} ${rem(12)}`,
  borderRadius: rem(9),
  backgroundColor: isDark(theme) ? 'rgba(255,255,255,.06)' : '#F1F4EE',
  color: theme.palette.text.primary,
  fontSize: rem(14.5),
  lineHeight: 1.45,
  fontWeight: Bold._600,
  overflowWrap: 'anywhere',
  '& i': { marginRight: rem(6), color: muted(theme), fontStyle: 'normal', fontWeight: Bold._500 },
}));

export const TickButton = styled(ButtonBase)(({ theme }) => ({ zIndex: 1, width: rem(44), height: rem(44), margin: `0 ${rem(-10)}`, borderRadius: rem(12), ...focusRing(theme) }));
export const Tick = styled('span', { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  display: 'grid',
  placeItems: 'center',
  width: rem(23),
  height: rem(23),
  boxSizing: 'border-box',
  borderRadius: rem(7),
  border: `1.5px solid ${$on ? strong(theme).back : alpha(theme.palette.text.primary, 0.42)}`,
  backgroundColor: $on ? strong(theme).back : 'transparent',
  color: strong(theme).front,
  '& svg': { fontSize: rem(17), visibility: $on ? 'visible' : 'hidden' },
}));

export const Faces = styled('span')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  '& > *': { width: rem(30), height: rem(30), fontSize: rem(13) },
  '& > * + *': { marginLeft: rem(-8) },
  '& > i': { display: 'grid', placeItems: 'center', boxSizing: 'border-box', borderRadius: '50%', fontStyle: 'normal', fontWeight: Bold._700 },
  '& > .nobody': { border: `1.5px dashed ${alpha(theme.palette.text.primary, 0.45)}`, color: muted(theme), fontSize: rem(17) },
  '& > .more': { backgroundColor: isDark(theme) ? '#3A414A' : '#E4E8E1', color: theme.palette.text.primary },
}));

// ── The ring ──
export const RingBox = styled('span')(({ theme }) => ({
  position: 'relative',
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  color: theme.palette.text.primary,
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  '& > svg:first-of-type': { position: 'absolute', inset: 0, transform: 'rotate(-90deg)' },
  '& .done': { stroke: isDark(theme) ? floowColors.white : INK },
  '& .now': { stroke: LIME },
  '& .left': { stroke: alpha(theme.palette.text.primary, 0.15) },
}));

// ── Cards on a phone ──
export const CardList = styled('ul')({ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${rem(310)}), 1fr))`, gap: rem(11), margin: 0, padding: 0, listStyle: 'none' });
export const JobCard = styled(Card, { shouldForwardProp: (p) => p !== '$marked' })<{ $marked: boolean }>(({ $marked }) => ({ padding: rem(15), borderRadius: rem(18), cursor: 'pointer', ...($marked && { outline: `3px solid ${LIME}` }) }));
export const CardTop = styled(Box)({ display: 'flex', gap: rem(12), '& > :first-of-type': { flex: 1 }, '& b': { fontSize: rem(17.5), fontWeight: Bold._700 } });
export const CardStep = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  margin: `${rem(12)} 0`,
  padding: `${rem(9)} ${rem(12)} ${rem(9)} ${rem(10)}`,
  borderRadius: rem(14),
  backgroundColor: isDark(theme) ? 'rgba(255,255,255,.06)' : '#F1F4EE',
  '& > :nth-of-type(2)': { flex: 1 },
}));
export const CardFacts = styled('dl')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `${rem(78)} minmax(0, 1fr)`,
  gap: `${rem(5)} ${rem(10)}`,
  margin: 0,
  fontSize: rem(15),
  lineHeight: 1.4,
  '& dt': { color: muted(theme), fontWeight: Bold._500, overflowWrap: 'anywhere' },
  '& dd': { margin: 0, color: theme.palette.text.primary, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& dd b': { fontWeight: Bold._700 },
  '& dd span': { color: muted(theme), fontWeight: Bold._500 },
}));

export const Nothing = styled(Card)(({ theme }) => ({
  display: 'grid',
  justifyItems: 'center',
  gap: rem(6),
  padding: `${rem(44)} ${rem(24)}`,
  textAlign: 'center',
  '& h3': { margin: 0, fontSize: rem(20), fontWeight: Bold._700, letterSpacing: '-0.02em' },
  '& p': { margin: `0 0 ${rem(10)}`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500 },
}));
export const More = styled(Box)({ display: 'flex', justifyContent: 'center', marginTop: rem(16) });

export const PickedBar = styled(Box)(({ theme }) => ({
  position: 'sticky',
  bottom: rem(16),
  zIndex: 5,
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  marginTop: rem(16),
  padding: `${rem(10)} ${rem(10)} ${rem(10)} ${rem(20)}`,
  borderRadius: rem(18),
  backgroundColor: isDark(theme) ? '#2B323A' : INK,
  color: floowColors.white,
  boxShadow: '0 24px 50px -16px rgba(0,0,0,.5)',
  '& b': { flex: 1, fontSize: rem(16.5), fontWeight: Bold._700 },
  [theme.breakpoints.down('sm')]: { bottom: `calc(${rem(74)} + env(safe-area-inset-bottom))`, paddingLeft: rem(16) },
}));

// ── The quick card ──
export const Quick = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    display: 'block',
    width: rem(430),
    height: 'auto',
    maxHeight: `calc(100% - ${rem(32)})`,
    margin: rem(16),
    borderRadius: rem(24),
    backgroundColor: theme.palette.colors.white,
    backgroundImage: 'none',
    color: theme.palette.text.primary,
    boxShadow: '0 40px 90px rgba(0,0,0,.4)',
    [theme.breakpoints.down('sm')]: { width: 'auto', maxHeight: '90%', margin: 0, borderRadius: `${rem(26)} ${rem(26)} 0 0`, paddingBottom: 'env(safe-area-inset-bottom)' },
  },
}));
export const QuickMap = styled(Box)(({ theme }) => ({ height: rem(140), backgroundColor: isDark(theme) ? '#2A2F36' : '#EAF0E4', pointerEvents: 'none', [theme.breakpoints.down('sm')]: { height: rem(110) } }));
export const QuickClose = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  top: rem(12),
  right: rem(12),
  zIndex: 1,
  width: rem(44),
  height: rem(44),
  borderRadius: '50%',
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.12)}, 0 6px 16px -6px rgba(0,0,0,.4)`,
  ...focusRing(theme),
}));
export const QuickBody = styled(Box, { shouldForwardProp: (p) => p !== '$noMap' })<{ $noMap: boolean }>(({ theme, $noMap }) => ({
  padding: `${rem($noMap ? 24 : 18)} ${rem(22)} ${rem(22)}`,
  '& hr': { width: '100%', height: 1, margin: `${rem(18)} 0`, border: 0, backgroundColor: theme.palette.divider },
  [theme.breakpoints.down('sm')]: { padding: `${rem($noMap ? 22 : 16)} ${rem(16)} ${rem(18)}` },
}));
export const QuickTop = styled(Box, { shouldForwardProp: (p) => p !== '$noMap' })<{ $noMap: boolean }>(({ theme, $noMap }) => ({
  display: 'flex',
  gap: rem(14),
  ...($noMap && { paddingRight: rem(44) }),
  '& > div': { flex: 1, minWidth: 0 },
  '& h2': { margin: 0, fontSize: rem(24), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.03em', overflowWrap: 'anywhere' },
  '& p': { margin: `${rem(4)} 0 0`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500, overflowWrap: 'anywhere' },
  '& p b': { color: theme.palette.text.primary, fontWeight: Bold._700 },
  '& > strong': { flex: 'none', fontSize: rem(23), fontWeight: Bold._700, letterSpacing: '-0.03em' },
}));
export const Reach = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: rem(8), marginTop: rem(18) });
export const ReachLink = styled(ButtonBase)(({ theme }) => ({
  flexDirection: 'column',
  gap: rem(3),
  minHeight: rem(62),
  borderRadius: rem(14),
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.14)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  '&:first-of-type': { backgroundColor: strong(theme).back, color: strong(theme).front },
  '&.Mui-disabled': { backgroundColor: 'transparent', color: muted(theme), opacity: 0.6 },
  '& svg': { fontSize: rem(21) },
  ...focusRing(theme),
}));
export const Bar = styled(Box)({ display: 'flex', gap: rem(4), marginBottom: rem(13) });
export const BarPart = styled('i', { shouldForwardProp: (p) => p !== '$state' })<{ $state: 'done' | 'now' | 'left' }>(({ theme, $state }) => ({
  flex: 1,
  height: rem(7),
  borderRadius: rem(4),
  backgroundColor: $state === 'done' ? (isDark(theme) ? floowColors.white : INK) : $state === 'now' ? LIME : alpha(theme.palette.text.primary, 0.14),
}));
export const QuickWho = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(11), minHeight: rem(34), margin: `${rem(14)} 0 ${rem(18)}`, fontSize: rem(15.5), fontWeight: Bold._600 });
export const QuickActions = styled(Box)({ display: 'flex', gap: rem(8), marginTop: rem(8), '& > button': { flex: 1, minHeight: rem(50) }, '& > .main': { flex: 2.4 } });
