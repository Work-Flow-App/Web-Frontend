import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import type { PictureTone } from './ToolPicture';

const { lime: LIME, ink: INK } = floowColors.brand;
const RED = '#C93A2B';
/** The showroom stays dark in both modes */
const SHOWROOM = 'radial-gradient(90% 130% at 50% -30%, #3A424B 0, #1B2026 46%, #111418 100%)';
const ON_DARK_MUTED = '#A9B4BC';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const red = (theme: Theme) => (isDark(theme) ? '#FF9A8F' : '#B42318');
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.06)' : '#F4F6F1');
const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);
const lift = (theme: Theme) => (isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 26px 44px -36px rgba(20,23,28,.5)');
const focus = (theme: Theme, offset = 2) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: offset } });
const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const arrive = keyframes`from { opacity: 0; transform: scale(.86); } to { opacity: 1; transform: none; }`;
const wait = keyframes`50% { opacity: .45; }`;

// ── Pictures ─────────────────────────────────────────────────────────────────

const TILE_BACK = (theme: Theme): Record<PictureTone, object> => {
  const light = isDark(theme)
    ? { background: 'linear-gradient(180deg, #F2F4EF, #D9DDD4)', boxShadow: 'inset 0 1px 0 #fff' }
    : { background: 'linear-gradient(180deg, #FFFFFF, #ECEFE8)', boxShadow: 'inset 0 1px 0 #fff, 0 0 0 1px rgba(20,23,28,.06), 0 14px 20px -14px rgba(20,23,28,.4)' };
  return { dark: { background: 'linear-gradient(180deg, #333A42, #1F242A)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.13), 0 14px 22px -12px rgba(0,0,0,.7)' }, light, late: light };
};

export const Tile = styled('span', hide$)<{ $tone: PictureTone; $size: number }>(({ theme, $tone, $size }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: rem($size),
  height: rem($size),
  overflow: 'hidden',
  borderRadius: rem($size * 0.28),
  transition: 'transform .18s',
  ...TILE_BACK(theme)[$tone],
  '& img': { width: '100%', height: '100%', objectFit: 'cover' },
  ...calm,
}));

export const Drawing = styled('svg', hide$)<{ $tone: PictureTone }>(({ $tone }) => ({
  filter: $tone === 'dark' ? 'drop-shadow(0 6px 6px rgba(0,0,0,.45))' : 'drop-shadow(0 5px 5px rgba(20,23,28,.22))',
  '& .detail': { fill: $tone === 'dark' ? '#2A3037' : '#F4F6F1' },
}));

// ── Top of the page ──────────────────────────────────────────────────────────

export const Bar = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(10),
  marginBottom: rem(18),
  '& .title': { flex: '1 1 auto', minWidth: rem(180) },
  '& h1': { margin: 0, color: theme.palette.text.primary, fontSize: rem(42), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& p': { margin: `${rem(8)} 0 0`, color: muted(theme), fontSize: rem(17), lineHeight: 1.4, fontWeight: Bold._600 },
  [theme.breakpoints.down('md')]: { '& h1': { fontSize: rem(38) } },
  [theme.breakpoints.down('sm')]: { marginBottom: rem(14), '& h1': { fontSize: rem(32) }, '& p': { display: 'none' } },
}));

export const Search = styled(InputBase)(({ theme }) => ({
  flex: '0 1 auto',
  width: rem(250),
  minHeight: rem(50),
  padding: `0 ${rem(16)}`,
  gap: rem(9),
  borderRadius: rem(16),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  '& input': { padding: 0 },
  '& input::placeholder': { color: muted(theme), opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
  [theme.breakpoints.down('lg')]: { order: 3, flex: '1 0 100%', width: '100%' },
}));

type Look = 'ink' | 'lime' | 'plain' | 'glass';
export const Action = styled(ButtonBase, hide$)<{ $look?: Look }>(({ theme, $look = 'plain' }) => ({
  flex: 'none',
  minHeight: rem(50),
  gap: rem(9),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(16),
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  whiteSpace: 'nowrap',
  ...{
    ink: { backgroundColor: isDark(theme) ? '#F1F3EE' : INK, color: isDark(theme) ? INK : floowColors.white },
    lime: { backgroundColor: LIME, color: INK },
    plain: { backgroundColor: theme.palette.colors.white, color: theme.palette.text.primary, boxShadow: `inset 0 0 0 1px ${line(theme)}` },
    glass: { backgroundColor: 'rgba(255,255,255,.1)', color: floowColors.white, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.1)' },
  }[$look],
  '&:hover': { filter: 'brightness(1.07)' },
  '&.Mui-disabled': { opacity: 0.5 },
  '&.round': { width: rem(50), padding: 0, borderRadius: '50%' },
  ...($look === 'glass' ? limeFocus : focus(theme)),
}));

export const CallLink = styled('a')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: rem(50),
  gap: rem(9),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(16),
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.colors.white,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  ...focus(theme),
}));

export const Groups = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginBottom: rem(18) });
export const Group = styled(ButtonBase, hide$)<{ $on?: boolean }>(({ theme, $on }) => ({
  minHeight: rem(48),
  gap: rem(6),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(24),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : theme.palette.colors.white,
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  boxShadow: $on ? undefined : `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  overflowWrap: 'anywhere',
  '&.round': { width: rem(48), padding: 0 },
  ...focus(theme),
}));

/** Here and Out, for phones */
export const Switch = styled(Box)(({ theme }) => ({ display: 'flex', gap: rem(5), marginBottom: rem(10), padding: rem(5), borderRadius: rem(24), backgroundColor: isDark(theme) ? 'rgba(255,255,255,.08)' : '#E6E9E2' }));
export const Side = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 1,
  minHeight: rem(58),
  gap: rem(9),
  borderRadius: rem(19),
  backgroundColor: $on ? theme.palette.colors.white : 'transparent',
  color: theme.palette.text.primary,
  boxShadow: $on ? '0 6px 14px -8px rgba(20,23,28,.45)' : undefined,
  fontFamily: 'inherit',
  fontSize: rem(20),
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  '& span': { opacity: 0.65, fontWeight: Bold._600 },
  '& i': { width: rem(10), height: rem(10), borderRadius: '50%', backgroundColor: RED },
  ...focus(theme, -2),
}));
export const GroupPick = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(52),
  marginBottom: rem(12),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(18),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '& span:first-of-type': { flex: 1, textAlign: 'left' },
  ...focus(theme),
}));

// ── Here ─────────────────────────────────────────────────────────────────────

export const Shelf = styled('section')(({ theme }) => ({
  padding: rem(30),
  borderRadius: rem(32),
  background: SHOWROOM,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 40px 60px -40px rgba(20,23,28,.8)',
  '& header': { display: 'flex', alignItems: 'center', gap: rem(14), marginBottom: rem(22) },
  '& h2': { margin: 0, fontSize: rem(30), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  '& header p': { margin: `${rem(3)} 0 0`, color: ON_DARK_MUTED, fontSize: rem(16), fontWeight: Bold._600 },
  '& header b': { marginLeft: 'auto', color: LIME, fontSize: rem(46), lineHeight: 1, fontWeight: Bold._500, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums' },
  '& .none': { margin: 0, padding: `${rem(22)} ${rem(6)}`, color: ON_DARK_MUTED, fontSize: rem(17), lineHeight: 1.5, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(22)} ${rem(10)} ${rem(24)}`, borderRadius: rem(28), '& header': { display: 'none' } },
}));

export const Tools = styled('ul')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(${rem(128)}, 1fr))`,
  gap: `${rem(24)} ${rem(6)}`,
  listStyle: 'none',
  margin: 0,
  padding: 0,
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: `${rem(20)} ${rem(4)}` },
}));

export const Tool = styled(ButtonBase, hide$)<{ $onDark?: boolean }>(({ theme, $onDark }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  width: '100%',
  height: '100%',
  minWidth: rem($onDark ? 0 : 96),
  padding: rem(4),
  borderRadius: rem(20),
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'center',
  animation: `${arrive} .28s ease-out`,
  '&:hover > span:first-of-type': { transform: 'translateY(-3px)' },
  '& b': { marginTop: rem(10), fontSize: rem(15.5), lineHeight: 1.2, fontWeight: Bold._600, letterSpacing: '-0.015em', overflowWrap: 'anywhere' },
  ...($onDark ? limeFocus : focus(theme)),
  ...calm,
}));

export const Due = styled('span', hide$)<{ $late?: boolean }>(({ theme, $late }) => ({ display: 'block', marginTop: rem(2), color: $late ? red(theme) : muted(theme), fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._600 }));

export const ShowAll = styled(ButtonBase)({
  width: '100%',
  minHeight: rem(50),
  marginTop: rem(20),
  borderRadius: rem(16),
  backgroundColor: 'rgba(255,255,255,.09)',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  ...limeFocus,
});

// ── Out ──────────────────────────────────────────────────────────────────────

export const Places = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(18),
  marginTop: rem(18),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(10), marginTop: 0 },
}));

export const Place = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  padding: rem(28),
  borderRadius: rem(30),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: lift(theme),
  '& .inside': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: `${rem(18)} ${rem(8)}`, flex: 1 },
  '& header': { display: 'flex', alignItems: 'center', gap: rem(14), flex: '1 1 210px', minWidth: 0 },
  '& h2': { margin: 0, fontSize: rem(23), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.04em', overflowWrap: 'anywhere' },
  '& header p': { margin: `${rem(3)} 0 0`, color: muted(theme), fontSize: rem(16), lineHeight: 1.35, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& ul': { display: 'flex', flexWrap: 'wrap', gap: rem(10), listStyle: 'none', margin: 0, padding: 0 },
  '& ul > li': { width: rem(112) },
  '& footer': { display: 'flex', alignItems: 'center', gap: rem(12), marginTop: rem(20), paddingTop: rem(18), borderTop: `1px solid ${line(theme)}`, fontSize: rem(16), fontWeight: Bold._600 },
  '& footer span': { flex: 1 },
  '& .dot': { display: 'inline-block', width: rem(9), height: rem(9), marginRight: rem(9), borderRadius: '50%', backgroundColor: RED },
  // With the menu open, a small screen has no more room for a card than a phone does
  [theme.breakpoints.down('lg')]: {
    padding: `${rem(18)} ${rem(18)} ${rem(11)}`,
    borderRadius: rem(26),
    '& .inside': { display: 'block' },
    '& header': { gap: rem(12), paddingBottom: rem(6) },
    '& h2': { fontSize: rem(19) },
    '& header p': { fontSize: rem(15) },
    '& ul': { display: 'block' },
    '& ul > li': { width: 'auto' },
    '& footer': { flexWrap: 'wrap', marginTop: rem(8), paddingTop: rem(12), paddingBottom: rem(6) },
    '& footer span': { whiteSpace: 'nowrap' },
  },
}));

/** One tool in a list, on phones and tablets */
export const Row = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  padding: `${rem(9)} 0`,
  borderRadius: rem(16),
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'left',
  '& .words': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(17.5), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  '& > svg': { color: muted(theme) },
  ...focus(theme),
}));

export const Quiet = styled(Box)(({ theme }) => ({
  gridColumn: '1 / -1',
  padding: `${rem(28)} ${rem(26)}`,
  borderRadius: rem(28),
  backgroundColor: soft(theme),
  color: muted(theme),
  fontSize: rem(17),
  lineHeight: 1.5,
  fontWeight: Bold._600,
  '&.busy': { minHeight: rem(140), animation: `${wait} 1.4s ease-in-out infinite` },
  '& b': { display: 'block', marginBottom: rem(4), color: theme.palette.text.primary, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > button': { marginTop: rem(16) },
  ...calm,
}));

export const Foot = styled(Box)({ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: rem(8), marginTop: rem(26) });
export const TextButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(12)}`,
  borderRadius: rem(12),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  textDecoration: 'underline',
  textUnderlineOffset: rem(4),
  '&.Mui-disabled': { opacity: 0.5 },
  ...focus(theme),
}));

// ── Windows ──────────────────────────────────────────────────────────────────

export const sheetPaper = (width: number) => (theme: Theme) => ({
  width: '100%',
  maxWidth: rem(width),
  margin: rem(16),
  borderRadius: rem(32),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: 'none',
  color: theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: { width: '100%', maxWidth: '100%', maxHeight: '92dvh', margin: 0, borderRadius: `${rem(32)} ${rem(32)} 0 0` },
});
export const sheetContainer = (theme: Theme) => ({ [theme.breakpoints.down('sm')]: { alignItems: 'flex-end' } });
export const sheetBackdrop = { backgroundColor: 'rgba(17,20,24,.55)', backdropFilter: 'blur(6px)' };

export const Inside = styled(Box)(({ theme }) => ({ padding: rem(30), overflowY: 'auto', [theme.breakpoints.down('sm')]: { padding: `${rem(24)} ${rem(18)} ${rem(26)}` } }));

export const SheetHead = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  marginBottom: rem(20),
  '& h2': { margin: 0, flex: 1, minWidth: 0, fontSize: rem(29), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& p': { margin: `${rem(6)} 0 0`, color: muted(theme), fontSize: rem(16.5), lineHeight: 1.35, fontWeight: Bold._600, letterSpacing: 0 },
  '& p.late': { color: red(theme) },
  [theme.breakpoints.down('sm')]: { '& h2': { fontSize: rem(24.5) } },
}));

export const PictureButton = styled(ButtonBase)(({ theme }) => ({
  position: 'relative',
  flex: 'none',
  borderRadius: rem(22),
  '& .pen': { position: 'absolute', right: rem(-7), bottom: rem(-7), display: 'grid', placeItems: 'center', width: rem(34), height: rem(34), borderRadius: '50%', backgroundColor: floowColors.white, color: INK, boxShadow: '0 0 0 1px rgba(20,23,28,.1), 0 5px 10px -4px rgba(20,23,28,.5)', '& svg': { fontSize: rem(18) } },
  ...focus(theme, 4),
}));

export const Big = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(64),
  gap: rem(10),
  borderRadius: rem(22),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(19),
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  '&:hover': { filter: 'brightness(1.05)' },
  '&.Mui-disabled': { opacity: 0.55 },
  ...focus(theme, 3),
}));

export const Pair = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(0, 1fr))', gridAutoFlow: 'column', gap: rem(9), marginTop: rem(9) });

export const Label = styled('b')({ display: 'block', margin: `${rem(22)} ${rem(2)} ${rem(10)}`, fontSize: rem(16.5), fontWeight: Bold._700 });

/** Two things you can change before handing a tool out */
export const Settings = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginBottom: rem(12) });

export const Pin = styled('span', hide$)<{ $size: number }>(({ theme, $size }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: rem($size),
  height: rem($size),
  borderRadius: rem($size / 3),
  backgroundColor: isDark(theme) ? 'rgba(255,255,255,.12)' : INK,
  color: LIME,
}));

export const TextPick = styled(ButtonBase)(({ theme }) => ({
  flex: '1 1 150px',
  minHeight: rem(54),
  justifyContent: 'space-between',
  gap: rem(8),
  padding: `${rem(6)} ${rem(12)} ${rem(6)} ${rem(17)}`,
  borderRadius: rem(18),
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  textAlign: 'left',
  ...focus(theme),
}));

export const Days = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  marginBottom: rem(12),
  padding: rem(10),
  borderRadius: rem(20),
  backgroundColor: soft(theme),
  '& > .MuiInputBase-root': { flex: 'none', width: rem(76), backgroundColor: theme.palette.colors.white, '& input': { textAlign: 'center', fontSize: rem(21), fontWeight: Bold._700 } },
  '& p': { flex: 1, minWidth: 0, margin: `0 0 0 ${rem(6)}`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.3, fontWeight: Bold._600 },
  '& p b': { display: 'block', color: theme.palette.text.primary, fontSize: rem(17), fontWeight: Bold._700 },
}));
export const Round = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(48),
  height: rem(48),
  borderRadius: '50%',
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  '&.Mui-disabled': { opacity: 0.4 },
  ...focus(theme),
}));

export const People = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))', gap: rem(9) });
export const Person = styled(ButtonBase)(({ theme }) => ({
  justifyContent: 'flex-start',
  gap: rem(14),
  minHeight: rem(72),
  padding: `${rem(10)} ${rem(16)}`,
  borderRadius: rem(22),
  backgroundColor: soft(theme),
  color: 'inherit',
  boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.05)}`,
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover': { boxShadow: `inset 0 0 0 2px ${theme.palette.text.primary}` },
  '&.Mui-disabled': { opacity: 0.5 },
  '& b': { display: 'block', fontSize: rem(18), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(15.5), lineHeight: 1.3, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  ...focus(theme),
}));

export const Choices = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 150px), 1fr))', gap: rem(9) });
export const Choice = styled(ButtonBase, hide$)<{ $on?: boolean }>(({ theme, $on }) => ({
  display: 'block',
  minHeight: rem(84),
  padding: `${rem(14)} ${rem(16)}`,
  borderRadius: rem(22),
  backgroundColor: $on ? (isDark(theme) ? '#F1F3EE' : INK) : soft(theme),
  color: $on ? (isDark(theme) ? INK : floowColors.white) : 'inherit',
  fontFamily: 'inherit',
  textAlign: 'left',
  '& b': { display: 'block', fontSize: rem(17.5), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  '& small': { fontSize: rem(15.5), fontWeight: Bold._600, opacity: 0.72 },
  '&.new': { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: rem(8), backgroundColor: 'transparent', border: `2px dashed ${alpha(theme.palette.text.primary, 0.28)}`, fontSize: rem(17), fontWeight: Bold._700 },
  ...focus(theme),
}));

// ── Add and change ───────────────────────────────────────────────────────────

export const FormPaper = styled('form')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '340px minmax(0, 1fr)',
  minHeight: 0,
  overflow: 'hidden',
  [theme.breakpoints.down('md')]: { display: 'block', overflowY: 'auto' },
}));

export const Preview = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: rem(26),
  background: SHOWROOM,
  color: floowColors.white,
  '& .show': { display: 'grid', placeItems: 'center', alignContent: 'center', gap: rem(24), flex: 1, minWidth: 0, textAlign: 'center' },
  '& .photo': { width: rem(230), height: rem(230), borderRadius: rem(40), objectFit: 'cover' },
  '& b': { display: 'block', fontSize: rem(27), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.04em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(6), color: ON_DARK_MUTED, fontSize: rem(16), fontWeight: Bold._600 },
  '& .buttons': { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: rem(9) },
  [theme.breakpoints.down('md')]: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(16),
    margin: `${rem(18)} ${rem(18)} 0`,
    padding: rem(16),
    borderRadius: rem(26),
    '& .show': { flex: 'none', width: rem(110) },
    '& .show > div': { display: 'none' },
    '& .show svg': { width: rem(92), height: rem(92) },
    '& .photo': { width: rem(104), height: rem(104), borderRadius: rem(26) },
    '& .buttons': { flex: 1, gridTemplateColumns: '1fr' },
  },
}));

export const Fields = styled(Box)(({ theme }) => ({
  minWidth: 0,
  maxHeight: '90vh',
  overflowY: 'auto',
  padding: rem(32),
  '& > header': { display: 'flex', alignItems: 'center', gap: rem(12), marginBottom: rem(20) },
  '& h2': { flex: 1, margin: 0, fontSize: rem(31), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  [theme.breakpoints.down('md')]: { maxHeight: 'none', padding: `${rem(20)} ${rem(18)} ${rem(24)}`, '& > header': { marginBottom: rem(14) }, '& h2': { fontSize: rem(27) } },
}));

export const Icons = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: `${rem(16)} ${rem(6)}` });

export const Two = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(10) });

export const Field = styled('label')(({ theme }) => ({
  display: 'block',
  marginBottom: rem(18),
  '& > span': { display: 'block', marginBottom: rem(8), fontSize: rem(16), fontWeight: Bold._700 },
  '& em': { display: 'block', marginTop: rem(7), color: red(theme), fontSize: rem(15.5), lineHeight: 1.35, fontStyle: 'normal', fontWeight: Bold._700 },
}));

export const TextBox = styled(InputBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(56),
  padding: `${rem(8)} ${rem(17)}`,
  borderRadius: rem(18),
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._600,
  colorScheme: isDark(theme) ? 'dark' : 'light',
  '& input, & textarea': { padding: 0, lineHeight: 1.4 },
  '& .before': { marginRight: rem(4), color: muted(theme) },
  '&.Mui-error': { boxShadow: `inset 0 0 0 2px ${red(theme)}` },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));

/** A closed line that says what's set, with a button to change it */
export const Line = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(14),
  minHeight: rem(54),
  '& > span': { flex: 1, minWidth: 0, color: muted(theme), fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._600, overflowWrap: 'anywhere' },
}));
export const Lines = styled(Box)(({ theme }) => ({ paddingTop: rem(6), borderTop: `1px solid ${line(theme)}`, '& .open': { padding: `${rem(4)} 0 ${rem(8)}` }, '& .open > p': { margin: `0 0 ${rem(10)}`, fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._600 } }));
export const Save = styled(Box)(({ theme }) => ({ display: 'flex', gap: rem(10), marginTop: rem(18), '& > :first-of-type': { flex: 1.4 }, '& > button': { flex: 1, minHeight: rem(62), borderRadius: rem(21), fontSize: rem(17.5), whiteSpace: 'normal' }, [theme.breakpoints.down('sm')]: { flexDirection: 'column', '& > button': { flex: 'none' } } }));
export const Help = styled(ButtonBase)(({ theme }) => ({ marginTop: rem(8), minHeight: rem(44), padding: `${rem(6)} ${rem(14)}`, borderRadius: rem(14), backgroundColor: isDark(theme) ? 'rgba(163,230,53,.18)' : '#EAF7D3', color: theme.palette.text.primary, fontFamily: 'inherit', fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._700, textAlign: 'left', ...focus(theme) }));

// ── One tool ─────────────────────────────────────────────────────────────────

export const Hero = styled('section')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(220px, 34%) minmax(0, 1fr)',
  alignItems: 'center',
  gap: rem(28),
  padding: rem(38),
  borderRadius: rem(32),
  background: SHOWROOM,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 40px 60px -40px rgba(20,23,28,.8)',
  '& .show': { display: 'grid', placeItems: 'center', minHeight: rem(230) },
  '& .photo': { width: '100%', maxWidth: rem(300), aspectRatio: '1', borderRadius: rem(36), objectFit: 'cover' },
  '& h1': { margin: 0, fontSize: rem(42), lineHeight: 1.06, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& p': { margin: `${rem(12)} 0 0`, fontSize: rem(19.5), lineHeight: 1.4, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& p.quiet': { marginTop: rem(4), color: ON_DARK_MUTED, fontSize: rem(17) },
  '& p.late': { marginTop: rem(4), color: '#FF9A8F', fontSize: rem(17) },
  '& .buttons': { display: 'flex', flexWrap: 'wrap', gap: rem(10), marginTop: rem(24) },
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(14), padding: `${rem(20)} ${rem(20)} ${rem(22)}`, borderRadius: rem(28), '& .show': { minHeight: rem(170) }, '& .photo': { maxHeight: rem(260), aspectRatio: 'auto' }, '& h1': { fontSize: rem(31) }, '& p': { fontSize: rem(17.5) }, '& .buttons > *': { flex: '1 1 130px' } },
}));

export const Cards = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', alignItems: 'start', gap: rem(18), marginTop: rem(18), '& > div': { display: 'grid', gap: rem(18), minWidth: 0 }, [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(12), marginTop: rem(12), '& > div': { gap: rem(12) } } }));

export const Card = styled('section')(({ theme }) => ({
  minWidth: 0,
  padding: `${rem(26)} ${rem(28)}`,
  borderRadius: rem(28),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: lift(theme),
  '& h2': { margin: `0 0 ${rem(8)}`, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > p': { margin: `0 0 ${rem(10)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._600, overflowWrap: 'anywhere', whiteSpace: 'pre-line' },
  '& ol, & dl': { listStyle: 'none', margin: 0, padding: 0 },
  '& li, & dl > div': { display: 'flex', alignItems: 'center', gap: rem(14), minHeight: rem(56), padding: `${rem(10)} 0`, borderBottom: `1px solid ${line(theme)}` },
  '& li:last-of-type, & dl > div:last-of-type': { borderBottom: 0 },
  '& li > span:nth-of-type(2)': { flex: 1, minWidth: 0 },
  '& li b': { display: 'block', fontSize: rem(17), lineHeight: 1.25, fontWeight: Bold._700, overflowWrap: 'anywhere' },
  '& li small': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& li > em': { flex: 'none', fontSize: rem(16), fontStyle: 'normal', fontWeight: Bold._700, fontVariantNumeric: 'tabular-nums' },
  '& dt': { flex: 1, color: muted(theme), fontSize: rem(16.5), fontWeight: Bold._600 },
  '& dd': { margin: 0, fontSize: rem(16.5), fontWeight: Bold._700, textAlign: 'right', overflowWrap: 'anywhere', minWidth: 0 },
  [theme.breakpoints.down('sm')]: { padding: rem(20) },
}));

export const Curve = styled('svg')(({ theme }) => ({
  display: 'block',
  width: '100%',
  height: 'auto',
  '& .under': { fill: isDark(theme) ? 'rgba(163,230,53,.16)' : '#EAF7D3' },
  '& .line': { fill: 'none', stroke: theme.palette.text.primary, strokeWidth: 3, strokeLinecap: 'round' },
  '& .now': { fill: LIME, stroke: theme.palette.text.primary, strokeWidth: 3 },
  '& text': { fill: muted(theme), fontSize: 14, fontWeight: Bold._600 },
}));

export const Files = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: rem(12), margin: `${rem(6)} 0 ${rem(16)}`, '& > div': { minWidth: 0 }, '& .name': { display: 'flex', alignItems: 'center', gap: rem(4), marginTop: rem(6), fontSize: rem(15), fontWeight: Bold._600, '& span': { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } } });
