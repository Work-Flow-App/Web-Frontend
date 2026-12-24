import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
const ORANGE = '#F0A83C';
const RED = '#E5483A';
/** The wheel's panel stays dark in both modes */
const SHOWROOM = 'radial-gradient(90% 130% at 50% -30%, #3A424B 0, #1B2026 46%, #111418 100%)';
const ON_DARK_MUTED = '#A9B4BC';

// How much room this page has, whether the menu is open or not
const WIDE = '@container (min-width: 900px)';
const MIDDLING = '@container (min-width: 620px) and (max-width: 899.98px)';
const NARROW = '@container (max-width: 619.98px)';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.06)' : '#F4F6F1');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') && p !== 'as' };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const arrive = keyframes`from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; }`;

export const Around = styled(Box)({ containerType: 'inline-size' });

export const Back = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(44),
  gap: rem(6),
  borderRadius: rem(10),
  color: muted(theme),
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  '& svg': { fontSize: rem(16) },
  ...focus(theme),
}));

export const Head = styled('header')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'center',
  columnGap: rem(16),
  marginBottom: rem(24),
  '& > button': { gridColumn: 2, gridRow: '1 / 3' },
  '& h1': { margin: 0, color: theme.palette.text.primary, fontSize: rem(42), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& p': { gridColumn: 1, margin: `${rem(8)} 0 0`, color: muted(theme), fontSize: rem(17), lineHeight: 1.4, fontWeight: Bold._600 },
  [NARROW]: { alignItems: 'start', marginBottom: rem(16), '& > button': { gridRow: 1 }, '& h1': { fontSize: rem(30) }, '& p': { gridColumn: '1 / -1', fontSize: rem(16) } },
}));

export const Save = styled(ButtonBase, hide$)<{ $ready: boolean }>(({ theme, $ready }) => ({
  flex: 'none',
  minHeight: rem(56),
  padding: `0 ${rem(28)}`,
  borderRadius: rem(20),
  backgroundColor: $ready ? LIME : isDark(theme) ? 'rgba(255,255,255,.1)' : '#E1E5DD',
  color: $ready ? INK : theme.palette.text.primary,
  cursor: $ready ? 'pointer' : 'default',
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._700,
  transition: 'background-color .2s',
  '&.Mui-disabled': { opacity: 0.6 },
  ...focus(theme),
  [NARROW]: { minHeight: rem(50), padding: `0 ${rem(20)}`, borderRadius: rem(17), fontSize: rem(17) },
}));

export const Columns = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(14),
  alignItems: 'start',
  [WIDE]: { gridTemplateColumns: 'minmax(0, 1fr) clamp(380px, 40%, 460px)', gap: rem(22), '& > section': { order: 2, position: 'sticky', top: rem(16) } },
});

// ── The list ─────────────────────────────────────────────────────────────────

export const Paper = styled('div')(({ theme }) => ({
  minWidth: 0,
  padding: rem(16),
  borderRadius: rem(36),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.04), 0 50px 70px -54px rgba(20,23,28,.6)',
  [NARROW]: { padding: rem(8), borderRadius: rem(30) },
}));
export const List = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(3) });

export const Row = styled(Box, hide$)<{ $open: boolean; $dragging: boolean }>(({ theme, $open, $dragging }) => ({
  position: 'relative',
  zIndex: $dragging ? 2 : undefined,
  padding: `${rem(11)} ${rem(18)}`,
  borderRadius: rem(24),
  backgroundColor: $dragging ? theme.palette.colors.white : $open ? soft(theme) : 'transparent',
  backgroundImage: $dragging && isDark(theme) ? 'linear-gradient(rgba(255,255,255,.08), rgba(255,255,255,.08))' : undefined,
  boxShadow: $dragging ? '0 0 0 1px rgba(20,23,28,.08), 0 24px 40px -18px rgba(20,23,28,.5)' : undefined,
  '& .line': { display: 'flex', alignItems: 'center', gap: rem(12) },
  '& .words': { flex: 1, minWidth: 0 },
  '& .words small': { display: 'block', padding: `0 0 ${rem(2)}`, color: muted(theme), fontSize: rem(15), fontWeight: Bold._600 },
  [NARROW]: { padding: `${rem(9)} ${rem(12)} ${rem(9)} ${rem(8)}`, '& .line': { gap: rem(5) } },
}));

/** The step's number, which is also what you drag it by */
export const Handle = styled(ButtonBase)(({ theme }) => ({
  position: 'relative',
  flex: 'none',
  width: rem(36),
  height: rem(44),
  marginLeft: rem(-8),
  borderRadius: rem(12),
  color: muted(theme),
  fontFamily: 'inherit',
  cursor: 'grab',
  touchAction: 'none',
  '& b': { fontSize: rem(20), fontWeight: Bold._700 },
  '& svg': { position: 'absolute', opacity: 0, fontSize: rem(24) },
  '&:hover, &:focus-visible': { '& b': { opacity: 0 }, '& svg': { opacity: 1 } },
  '&:active': { cursor: 'grabbing' },
  '@media (hover: none)': { '&:hover:not(:active) b': { opacity: 1 }, '&:hover:not(:active) svg': { opacity: 0 } },
  ...focus(theme),
  [NARROW]: { marginLeft: 0, width: rem(32), '& b': { fontSize: rem(18) } },
}));

export const Name = styled(InputBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(44),
  padding: 0,
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: rem(22),
  fontWeight: Bold._700,
  letterSpacing: '-0.035em',
  '& textarea': { padding: 0, lineHeight: 1.25 },
  '& textarea::placeholder': { color: isDark(theme) ? '#FF9A8F' : '#B42318', opacity: 1 },
  '&.Mui-error': { boxShadow: `inset 0 -2px 0 ${isDark(theme) ? '#FF9A8F' : '#B42318'}` },
  [NARROW]: { fontSize: rem(18), letterSpacing: '-0.03em' },
}));

export const Time = styled(ButtonBase, hide$)<{ $set: boolean }>(({ theme, $set }) => ({
  flex: 'none',
  maxWidth: '45%',
  minHeight: rem(44),
  padding: `${rem(4)} ${rem(16)}`,
  borderRadius: rem(22),
  backgroundColor: $set ? (isDark(theme) ? 'rgba(163,230,53,.2)' : '#EAF7D3') : isDark(theme) ? 'rgba(255,255,255,.1)' : '#EEF1EA',
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  ...focus(theme),
  [NARROW]: { padding: `${rem(4)} ${rem(12)}` },
}));

export const Details = styled(Box)({ padding: `${rem(6)} 0 ${rem(4)}`, animation: `${arrive} .2s ease-out`, ...calm });
export const Note = styled(InputBase)(({ theme }) => ({
  width: '100%',
  padding: `${rem(12)} ${rem(15)}`,
  borderRadius: rem(16),
  backgroundColor: theme.palette.colors.white,
  color: 'inherit',
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  '& textarea': { padding: 0, lineHeight: 1.45 },
  '& textarea::placeholder': { color: muted(theme), opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));

export const Times = styled(Box)(({ theme }) => ({
  marginTop: rem(12),
  padding: rem(14),
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  animation: `${arrive} .2s ease-out`,
  ...calm,
}));
export const Units = styled(Box)(({ theme }) => ({ display: 'flex', gap: rem(4), padding: rem(4), borderRadius: rem(19), backgroundColor: isDark(theme) ? 'rgba(255,255,255,.08)' : '#E6E9E2' }));
export const UnitPick = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 1,
  minHeight: rem(46),
  borderRadius: rem(15),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : floowColors.white) : 'transparent',
  color: $on ? INK : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  ...focus(theme),
}));
export const Steppers = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: `${rem(16)} ${rem(22)}`, marginTop: rem(16), '& .never': { display: 'block', fontSize: rem(16), fontWeight: Bold._700 } });
export const Stepper = styled(Box)({
  '& > b': { display: 'flex', alignItems: 'center', gap: rem(8), fontSize: rem(16), fontWeight: Bold._700 },
  '& > div': { display: 'flex', alignItems: 'center', gap: rem(6), marginTop: rem(9) },
});
export const Amount = styled('label')(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'center',
  flex: 1,
  minWidth: 0,
  gap: rem(5),
  fontSize: rem(17),
  fontWeight: Bold._700,
  '& input': {
    minWidth: rem(34),
    maxWidth: rem(64),
    padding: `${rem(8)} ${rem(4)}`,
    border: 0,
    borderRadius: rem(10),
    background: soft(theme),
    color: 'inherit',
    font: 'inherit',
    fontSize: rem(19),
    textAlign: 'center',
    outline: 'none',
  },
  '& input:focus': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));
export const Wide = styled(ButtonBase)(({ theme }) => ({ width: '100%', minHeight: rem(48), marginTop: rem(9), borderRadius: rem(24), boxShadow: `inset 0 0 0 1px ${line(theme)}`, fontFamily: 'inherit', fontSize: rem(16), fontWeight: Bold._700, ...focus(theme) }));

export const Acts = styled(Box)({ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: rem(8), marginTop: rem(12) });
export const Round = styled(ButtonBase, hide$)<{ $onDark?: boolean }>(({ theme, $onDark }) => ({
  flex: 'none',
  width: rem(46),
  height: rem(46),
  borderRadius: '50%',
  backgroundColor: $onDark ? 'rgba(255,255,255,.13)' : theme.palette.colors.white,
  color: $onDark ? floowColors.white : theme.palette.text.primary,
  boxShadow: $onDark ? undefined : `inset 0 0 0 1px ${line(theme)}`,
  '& svg': { fontSize: rem(22) },
  '&.Mui-disabled': { opacity: 0.4 },
  ...($onDark ? limeFocus : focus(theme)),
}));
export const Link = styled(ButtonBase, hide$)<{ $onDark?: boolean }>(({ theme, $onDark }) => ({
  minHeight: rem(44),
  padding: `0 ${rem(8)}`,
  borderRadius: rem(10),
  color: $onDark ? floowColors.white : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem($onDark ? 15.5 : 16),
  fontWeight: Bold._700,
  textDecoration: 'underline',
  textUnderlineOffset: rem(4),
  ...($onDark ? limeFocus : focus(theme)),
}));

export const Next = styled('form')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  marginTop: rem(8),
  padding: `${rem(14)} ${rem(18)} ${rem(4)}`,
  borderTop: `1px solid ${line(theme)}`,
  '& > svg': { color: muted(theme) },
  '& input': { flex: 1, minWidth: 0, minHeight: rem(50), padding: 0, border: 0, outline: 'none', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: rem(22), fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& input::placeholder': { color: muted(theme), opacity: 1 },
  '& button': { flex: 'none', minHeight: rem(50), padding: `0 ${rem(26)}`, border: 0, borderRadius: rem(17), backgroundColor: isDark(theme) ? '#F1F3EE' : INK, color: isDark(theme) ? INK : floowColors.white, font: 'inherit', fontSize: rem(16.5), fontWeight: Bold._700, cursor: 'pointer', ...focus(theme) },
  [NARROW]: { gap: rem(8), padding: `${rem(12)} ${rem(8)} ${rem(6)} ${rem(12)}`, '& input': { fontSize: rem(18) }, '& button': { padding: `0 ${rem(20)}` } },
}));

export const Undo = styled(Box)({
  position: 'sticky',
  bottom: rem(16),
  zIndex: 3,
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  maxWidth: rem(520),
  margin: `${rem(16)} auto 0`,
  padding: `${rem(8)} ${rem(10)} ${rem(8)} ${rem(20)}`,
  borderRadius: rem(22),
  backgroundColor: INK,
  color: floowColors.white,
  boxShadow: '0 0 0 1px rgba(255,255,255,.14), 0 20px 34px -18px rgba(0,0,0,.6)',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  animation: `${arrive} .2s ease-out`,
  '& span': { flex: 1, minWidth: 0, overflowWrap: 'anywhere' },
  '& button': { flex: 'none', minHeight: rem(46), padding: `0 ${rem(18)}`, border: 0, borderRadius: rem(15), backgroundColor: LIME, color: INK, font: 'inherit', fontWeight: Bold._700, cursor: 'pointer', ...limeFocus },
  // Above the bar at the bottom of a phone
  [NARROW]: { bottom: rem(76) },
  ...calm,
});

// ── The wheel ────────────────────────────────────────────────────────────────

export const Panel = styled('section')(({ theme }) => ({
  minWidth: 0,
  padding: `${rem(30)} ${rem(28)} ${rem(26)}`,
  borderRadius: rem(38),
  background: SHOWROOM,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : undefined,
  overflow: 'hidden',
  [NARROW]: { padding: `${rem(22)} ${rem(12)} ${rem(20)}`, borderRadius: rem(32) },
  [MIDDLING]: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 380px)', gridTemplateRows: '1fr auto', columnGap: rem(20) },
}));

export const Total = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  marginBottom: rem(26),
  '& > div': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', color: LIME, fontSize: rem(46), lineHeight: 1, fontWeight: Bold._600, letterSpacing: '-0.06em' },
  '& span': { display: 'block', marginTop: rem(8), color: '#D5DBDF', fontSize: rem(16), fontWeight: Bold._600 },
  [NARROW]: { marginBottom: rem(18), padding: `0 ${rem(8)}`, '& b': { fontSize: rem(38) } },
  [MIDDLING]: { flexDirection: 'column', alignItems: 'flex-start', '& > div': { flex: 'none' } },
});
export const Play = styled(ButtonBase)({ flex: 'none', width: rem(62), height: rem(62), borderRadius: '50%', backgroundColor: LIME, color: INK, '& svg': { fontSize: rem(34) }, '&:hover': { filter: 'brightness(1.06)' }, ...limeFocus });

export const WheelBox = styled(Box)({
  position: 'relative',
  width: '100%',
  maxWidth: rem(404),
  margin: '0 auto',
  containerType: 'inline-size',
  // Only the ring itself takes a finger, so the page still scrolls from everywhere else
  '& svg[role="img"]': { display: 'block', width: '100%', overflow: 'visible', pointerEvents: 'none', userSelect: 'none', WebkitUserSelect: 'none' },
  '& circle': { fill: 'none', transition: 'stroke-dasharray .35s, stroke-dashoffset .35s, stroke .2s', pointerEvents: 'none' },
  '& .grab, & .piece, & g > circle': { touchAction: 'none', cursor: 'grab' },
  '& .grab': { stroke: 'transparent', pointerEvents: 'stroke' },
  '& .piece, & .good, & .check': { pointerEvents: 'stroke' },
  '& .grab:active, & circle:active': { cursor: 'grabbing' },
  '& .piece': { stroke: '#F1F3EE' },
  '& .piece.any': { stroke: '#4A555F' },
  '& .good': { stroke: LIME },
  '& .check': { stroke: ORANGE },
  '& .late': { stroke: RED },
  '& text': { fill: INK, fontSize: 21, fontWeight: Bold._700, textAnchor: 'middle', dominantBaseline: 'central', pointerEvents: 'none' },
  '& text.any': { fill: floowColors.white },
  '& .top': { position: 'absolute', zIndex: 1, top: rem(-7), left: '50%', marginLeft: rem(-9), width: 0, height: 0, border: `${rem(9)} solid transparent`, borderBottom: 0, borderTop: `${rem(12)} solid ${LIME}`, pointerEvents: 'none' },
  '@media (prefers-reduced-motion: reduce)': { '& circle': { transition: 'none' } },
  [MIDDLING]: { gridColumn: 2, gridRow: '1 / 3' },
});

export const Turning = styled('g', hide$)<{ $still: boolean; $own?: boolean }>(({ $still, $own }) => ({
  transformOrigin: $own ? '0 0' : '200px 200px',
  transition: $still ? 'none' : 'transform .6s cubic-bezier(.3, 1.25, .5, 1)',
  ...calm,
}));

export const Middle = styled(Box)({
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: '70%',
  transform: 'translate(-50%, -50%)',
  textAlign: 'center',
  pointerEvents: 'none',
  '& button': { pointerEvents: 'auto' },
  '& > span': { display: 'block', color: ON_DARK_MUTED, fontSize: rem(16), fontWeight: Bold._600 },
  '& h2': {
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    maxWidth: '88%',
    margin: `${rem(2)} auto 0`,
    fontSize: rem(23),
    lineHeight: 1.12,
    fontWeight: Bold._700,
    letterSpacing: '-0.045em',
    overflowWrap: 'anywhere',
  },
  '& p': { margin: `${rem(12)} 0 ${rem(4)}`, color: ON_DARK_MUTED, fontSize: rem(16), fontWeight: Bold._600 },
  '@container (max-width: 350px)': { '& h2': { fontSize: rem(19) }, '& > span': { fontSize: rem(15) } },
});

export const WheelTime = styled(Box, hide$)<{ $tone: 'good' | 'late' }>(({ $tone }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(6),
  marginTop: rem(9),
  '& > span': { width: rem(112), lineHeight: 1.15 },
  '& small': { display: 'block', color: ON_DARK_MUTED, fontSize: rem(14.5), fontWeight: Bold._600 },
  '& b': { display: 'block', color: $tone === 'good' ? LIME : '#FF8B7E', fontSize: rem(21), fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '@container (max-width: 350px)': { marginTop: rem(5), gap: rem(2), '& > span': { width: rem(100) }, '& > button': { width: rem(44), height: rem(44) }, '& b': { fontSize: rem(19) } },
}));
export const SetTime = styled(ButtonBase)({ minHeight: rem(48), marginTop: rem(8), padding: `0 ${rem(22)}`, borderRadius: rem(24), backgroundColor: floowColors.white, color: INK, fontFamily: 'inherit', fontSize: rem(16.5), fontWeight: Bold._700, ...limeFocus });

export const Dot = styled('i', hide$)<{ $tone: 'good' | 'check' | 'late' }>(({ $tone }) => ({ flex: 'none', width: rem(12), height: rem(12), borderRadius: '50%', backgroundColor: { good: LIME, check: ORANGE, late: RED }[$tone] }));
export const Legend = styled(Box)({
  marginTop: rem(24),
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '& > div': { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${rem(6)} ${rem(18)}`, color: '#D5DBDF' },
  '& span': { display: 'flex', alignItems: 'center', gap: rem(7) },
  '& p': { margin: `${rem(12)} 0 0`, color: ON_DARK_MUTED, textAlign: 'center' },
  [MIDDLING]: { gridColumn: 1, gridRow: 2, '& > div': { flexDirection: 'column' }, '& p': { textAlign: 'left' } },
});

// ── A workflow without steps ─────────────────────────────────────────────────

export const First = styled('form')({
  display: 'flex',
  gap: rem(10),
  padding: rem(28),
  borderRadius: rem(34),
  background: SHOWROOM,
  '& input': { flex: 1, minWidth: 0, minHeight: rem(66), padding: `0 ${rem(22)}`, border: 0, borderRadius: rem(21), background: floowColors.white, color: INK, font: 'inherit', fontSize: rem(22), fontWeight: Bold._700, letterSpacing: '-0.03em', outline: 'none' },
  '& input:focus': { boxShadow: `0 0 0 3px ${LIME}` },
  '& input::placeholder': { color: '#6B7276', opacity: 1 },
  '& button': { flex: 'none', minHeight: rem(66), padding: `0 ${rem(28)}`, border: 0, borderRadius: rem(21), backgroundColor: LIME, color: INK, font: 'inherit', fontSize: rem(18), fontWeight: Bold._700, cursor: 'pointer', ...limeFocus },
  [NARROW]: { flexDirection: 'column', padding: rem(16), borderRadius: rem(28), '& input': { flex: 'none', fontSize: rem(19) } },
});
export const Half = styled('h2')(({ theme }) => ({ margin: `${rem(34)} 0 ${rem(16)}`, color: theme.palette.text.primary, fontSize: rem(26), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.04em' }));
export const ReadyMade = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: rem(16) });
export const Ready = styled(ButtonBase)(({ theme }) => ({
  flexDirection: 'column',
  alignItems: 'stretch',
  justifyContent: 'flex-start',
  padding: rem(24),
  borderRadius: rem(28),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 26px 44px -36px rgba(20,23,28,.5)',
  fontFamily: 'inherit',
  textAlign: 'left',
  '& > b': { fontSize: rem(21), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& ol': { flex: 1, display: 'grid', alignContent: 'start', gap: rem(11), listStyle: 'none', margin: `${rem(18)} 0 ${rem(22)}`, padding: 0 },
  '& li': { display: 'flex', alignItems: 'center', gap: rem(11), fontSize: rem(16.5), lineHeight: 1.3, fontWeight: Bold._600 },
  '& i': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(28), height: rem(28), borderRadius: '50%', backgroundColor: soft(theme), fontStyle: 'normal', fontSize: rem(15), fontWeight: Bold._700 },
  '& .use': { display: 'grid', placeItems: 'center', minHeight: rem(50), borderRadius: rem(17), backgroundColor: isDark(theme) ? '#F1F3EE' : INK, color: isDark(theme) ? INK : floowColors.white, fontSize: rem(16.5), fontWeight: Bold._700 },
  ...focus(theme),
}));
