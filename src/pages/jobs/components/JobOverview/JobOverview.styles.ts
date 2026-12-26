import { Box, ButtonBase, Drawer, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import type { StepTone } from './jobRules';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const SMOOTH = 'cubic-bezier(.2,.8,.2,1)';

/** Hairlines and soft shadows: together they lift a card without a heavy border. */
const hairline = (theme: Theme) => `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.12 : 0.07)}`;
const lift = (theme: Theme) =>
  isDark(theme) ? hairline(theme) : `${hairline(theme)}, 0 1px 2px rgba(20,23,28,.04), 0 18px 40px -28px rgba(20,23,28,.28)`;
/** The dark "do next" panel. A little lighter in dark mode, so it stands off the page. */
export const inkSurface = (theme: Theme) => ({
  backgroundColor: isDark(theme) ? '#20252C' : INK,
  color: floowColors.white,
});
const focusRing = (theme: Theme) => ({
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
});
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };

/** Softer than black but still easy to read; the theme's own grey is too faint for small text */
export const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');

const toneColor = (theme: Theme, tone: StepTone) => {
  if (tone === 'late') return isDark(theme) ? '#FF9A8F' : '#B42318';
  if (tone === 'soon') return isDark(theme) ? '#F6C56B' : '#8A4B00';
  return muted(theme);
};

const drawTick = keyframes`from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; }`;
const openDown = keyframes`from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; }`;

// ── Buttons ──────────────────────────────────────────────────────────────────

/** The one main action in a panel */
export const MainButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(12),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._700,
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), 0 1px 2px rgba(20,23,28,.2)',
  transition: 'filter .14s, transform .1s',
  '&:hover': { filter: 'brightness(1.06)' },
  '&:active': { transform: 'scale(.98)' },
  '&.Mui-disabled': { opacity: 0.55 },
  ...focusRing(theme),
  ...calm,
}));

export const QuietButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(16)}`,
  gap: rem(7),
  borderRadius: rem(12),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  whiteSpace: 'nowrap',
  boxShadow: hairline(theme),
  transition: 'box-shadow .14s, transform .1s',
  '&:hover': { boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.28)}` },
  '&:active': { transform: 'scale(.98)' },
  '&.Mui-disabled': { opacity: 0.5 },
  '& svg': { fontSize: rem(19) },
  ...focusRing(theme),
  ...calm,
}));

/** A choice shown as plain text with an arrow */
export const PickButton = styled(ButtonBase)(({ theme }) => ({
  maxWidth: '100%',
  minWidth: 0,
  minHeight: rem(44),
  gap: rem(5),
  borderRadius: rem(8),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._700,
  '& .label': { flex: 'none', color: muted(theme), fontWeight: Bold._500 },
  '& .value': { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& svg': { flex: 'none', fontSize: rem(19) },
  ...focusRing(theme),
}));

// ── Page ─────────────────────────────────────────────────────────────────────

export const Page = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(1360),
  boxSizing: 'border-box',
  margin: '0 auto',
  padding: `${rem(24)} ${rem(32)} ${rem(40)}`,
  [theme.breakpoints.down('lg')]: { padding: `${rem(20)} ${rem(20)} ${rem(32)}` },
  [theme.breakpoints.down('sm')]: { padding: `${rem(8)} ${rem(14)} ${rem(28)}` },
}));

// ── Header and tabs ──────────────────────────────────────────────────────────

export const Header = styled('header')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  [theme.breakpoints.down('sm')]: { gap: rem(6) },
}));

export const HeaderText = styled(Box)({ flex: 1, minWidth: 0 });

export const Title = styled('h1')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: rem(34),
  lineHeight: 1.12,
  fontWeight: Bold._700,
  letterSpacing: '-0.035em',
  [theme.breakpoints.down('sm')]: { fontSize: rem(24) },
}));

export const Subtitle = styled('p')(({ theme }) => ({
  margin: `${rem(3)} 0 0`,
  color: muted(theme),
  fontSize: rem(16),
  fontWeight: Bold._500,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  [theme.breakpoints.down('sm')]: { fontSize: rem(14.5), marginTop: 0 },
}));

export const BackButton = styled(ButtonBase)(({ theme }) => ({
  flexShrink: 0,
  width: rem(44),
  height: rem(44),
  marginLeft: rem(-10),
  borderRadius: '50%',
  color: muted(theme),
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.06), color: theme.palette.text.primary },
  ...focusRing(theme),
}));

export const StatusDot = styled('span', { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ $color }) => ({
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: $color,
  boxShadow: `0 0 0 3px ${alpha($color, 0.24)}`,
}));

export const Tabs = styled('nav')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(6),
  margin: `${rem(20)} 0 ${rem(24)}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('sm')]: { gap: 0, margin: `${rem(12)} 0 ${rem(16)}` },
}));

export const Tab = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  height: rem(48),
  marginBottom: -1,
  padding: `${rem(3)} ${rem(14)} 0`,
  gap: rem(4),
  borderBottom: `3px solid ${$on ? LIME : 'transparent'}`,
  color: $on ? theme.palette.text.primary : muted(theme),
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  whiteSpace: 'nowrap',
  '&:hover': { color: theme.palette.text.primary },
  '& svg': { fontSize: rem(20) },
  ...focusRing(theme),
  [theme.breakpoints.down('sm')]: { padding: `${rem(3)} ${rem(12)} 0` },
}));

export const TabSpace = styled('span')({ flex: 1 });

// ── Layout ───────────────────────────────────────────────────────────────────

export const Layout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 340px',
  alignItems: 'start',
  gap: rem(28),
  [theme.breakpoints.down('lg')]: { gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: rem(20) },
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(16) },
}));

export const Column = styled(Box)({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'inherit' });

export const Card = styled('section')(({ theme }) => ({
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: lift(theme),
  overflow: 'hidden',
}));

// ── Do next ──────────────────────────────────────────────────────────────────

export const NextPanel = styled('section')(({ theme }) => ({
  ...inkSurface(theme),
  padding: `${rem(24)} ${rem(26)}`,
  borderRadius: rem(20),
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,.09), 0 1px 2px rgba(20,23,28,.2), 0 24px 44px -26px rgba(20,23,28,.6)',
  [theme.breakpoints.down('sm')]: { padding: rem(18) },
}));

export const NeedRow = styled(Box, { shouldForwardProp: (p) => p !== '$more' })<{ $more?: boolean }>(({ theme, $more }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: `${rem(14)} ${rem(20)}`,
  ...($more && { paddingTop: rem(16), marginTop: rem(16), borderTop: '1px solid rgba(255,255,255,.12)' }),
  '& > :first-of-type': { flex: '1 1 260px', minWidth: 0 },
  [theme.breakpoints.down('sm')]: { '& > *': { width: '100%', flex: '1 1 100%' } },
}));

export const NeedTitle = styled('h2', { shouldForwardProp: (p) => p !== '$small' })<{ $small?: boolean }>(({ theme, $small }) => ({
  margin: 0,
  fontSize: rem($small ? 17 : 23),
  lineHeight: 1.25,
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
  [theme.breakpoints.down('sm')]: { fontSize: rem($small ? 17 : 20) },
}));

export const NeedText = styled('p')({
  margin: `${rem(4)} 0 0`,
  color: '#B7BDC4',
  fontSize: rem(15.5),
  lineHeight: 1.45,
  fontWeight: Bold._500,
});

export const NeedActions = styled(Box)({ display: 'flex', gap: rem(8), '& > *': { flex: '1 1 auto' } });

/** A second action on the dark panel */
export const InkButton = styled(MainButton)({
  backgroundColor: 'rgba(255,255,255,.12)',
  color: floowColors.white,
  boxShadow: 'none',
  '&:focus-visible': { outlineColor: LIME },
});

export const MoreNeeds = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ $open }) => ({
  minHeight: rem(44),
  marginTop: rem(8),
  marginBottom: rem(-12),
  gap: rem(4),
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  '& svg': { fontSize: rem(20), color: LIME, transition: 'transform .2s', transform: $open ? 'rotate(180deg)' : 'none' },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2, borderRadius: rem(6) },
}));

// ── Steps ────────────────────────────────────────────────────────────────────

export const StepsHead = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(16), marginBottom: rem(12) });

export const SectionTitle = styled('h2')(({ theme }) => ({
  flex: 1,
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: rem(21),
  lineHeight: 1.25,
  fontWeight: Bold._700,
  letterSpacing: '-0.02em',
}));

/** Next to the title; what's beside it moves to the other end */
export const TeamButton = styled(QuietButton)({ flex: 'none', minHeight: rem(44), marginRight: 'auto', padding: `0 ${rem(15)} 0 ${rem(12)}` });

/** A phone keeps the count and leaves the bar out */
export const Progress = styled('span')(({ theme }) => ({ flex: 'none', display: 'flex', gap: rem(3), width: 'min(200px, 30%)', [theme.breakpoints.down('sm')]: { display: 'none' } }));

export const ProgressPart = styled('span', { shouldForwardProp: (p) => p !== '$state' })<{ $state: 'done' | 'now' | 'next' }>(
  ({ theme, $state }) => ({
    flex: 1,
    height: rem(5),
    borderRadius: rem(3),
    transition: 'background-color .3s',
    backgroundColor:
      $state === 'now' ? LIME : $state === 'done' ? theme.palette.text.primary : alpha(theme.palette.text.primary, 0.14),
  })
);

export const Count = styled('span')(({ theme }) => ({
  flex: 'none',
  color: muted(theme),
  fontSize: rem(15),
  fontWeight: Bold._500,
  fontVariantNumeric: 'tabular-nums',
}));

interface RowProps {
  $now: boolean;
  $dragging?: boolean;
}

export const StepRow = styled('li', { shouldForwardProp: (p) => p !== '$now' && p !== '$dragging' })<RowProps>(
  ({ theme, $now, $dragging }) => ({
    position: 'relative',
    listStyle: 'none',
    backgroundColor: $now ? (isDark(theme) ? alpha(LIME, 0.08) : '#FAFDF3') : theme.palette.colors.white,
    ...($dragging && { zIndex: 5, borderRadius: rem(14), boxShadow: '0 18px 40px -14px rgba(20,23,28,.55)' }),
    '&:not(:first-of-type)::before': {
      content: '""',
      position: 'absolute',
      zIndex: 1,
      top: 0,
      left: rem(64),
      right: 0,
      height: 1,
      backgroundColor: theme.palette.divider,
    },
    [theme.breakpoints.down('sm')]: { '&:not(:first-of-type)::before': { left: rem(60) } },
  })
);

export const StepList = styled('ol')({ margin: 0, padding: 0 });

/** The line that joins one step's circle to the next */
export const Rail = styled('span', { shouldForwardProp: (p) => p !== '$part' && p !== '$done' })<{ $part: 'above' | 'below'; $done: boolean }>(
  ({ theme, $part, $done }) => ({
    position: 'absolute',
    left: rem(34),
    width: 2,
    backgroundColor: $done ? theme.palette.text.primary : alpha(theme.palette.text.primary, 0.13),
    ...($part === 'above' ? { top: 0, height: rem(18) } : { top: rem(49), bottom: 0 }),
    [theme.breakpoints.down('sm')]: { left: rem(30) },
  })
);

export const StepButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(14),
  width: '100%',
  minHeight: rem(66),
  padding: `${rem(10)} ${rem(14)} ${rem(10)} ${rem(20)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.025) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(10)} ${rem(10)} ${rem(10)} ${rem(16)}` },
}));

export const Marker = styled('span', { shouldForwardProp: (p) => p !== '$state' })<{ $state: 'done' | 'now' | 'next' | 'skipped' }>(
  ({ theme, $state }) => ({
    position: 'relative',
    zIndex: 2,
    flex: 'none',
    display: 'grid',
    placeItems: 'center',
    width: rem(30),
    height: rem(30),
    boxSizing: 'border-box',
    borderRadius: '50%',
    fontSize: rem(14),
    fontWeight: Bold._700,
    fontVariantNumeric: 'tabular-nums',
    ...($state === 'done' && { backgroundColor: INK, color: LIME, border: isDark(theme) ? `1.5px solid ${LIME}` : 'none' }),
    ...($state === 'now' && { backgroundColor: LIME, color: INK, boxShadow: `0 0 0 5px ${alpha(LIME, 0.24)}` }),
    ...(($state === 'next' || $state === 'skipped') && {
      backgroundColor: theme.palette.colors.white,
      color: muted(theme),
      border: `1.5px ${$state === 'skipped' ? 'dashed' : 'solid'} ${alpha(theme.palette.text.primary, 0.24)}`,
    }),
    '& path': { strokeDasharray: 24, animation: `${drawTick} .34s .12s ${SMOOTH} both` },
    '@media (prefers-reduced-motion: reduce)': { '& path': { animation: 'none' } },
  })
);

export const StepText = styled('span')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  [theme.breakpoints.down('sm')]: { display: 'block' },
}));

export const StepName = styled('span', { shouldForwardProp: (p) => p !== '$now' && p !== '$skipped' })<{ $now: boolean; $skipped: boolean }>(
  ({ theme, $now, $skipped }) => ({
    flex: 1,
    minWidth: 0,
    display: 'block',
    fontSize: rem(16.5),
    lineHeight: 1.3,
    fontWeight: $now ? Bold._700 : Bold._600,
    overflowWrap: 'anywhere',
    ...($skipped && { color: muted(theme), textDecoration: 'line-through' }),
  })
);

export const StepSays = styled('span', { shouldForwardProp: (p) => p !== '$tone' })<{ $tone: StepTone }>(({ theme, $tone }) => ({
  flex: 'none',
  display: 'block',
  maxWidth: '50%',
  color: toneColor(theme, $tone),
  fontSize: rem(15),
  lineHeight: 1.3,
  fontWeight: $tone === 'plain' ? Bold._500 : Bold._600,
  [theme.breakpoints.down('sm')]: { maxWidth: 'none', marginTop: rem(1), fontSize: rem(14.5) },
}));

export const Faces = styled('span')(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  justifyContent: 'flex-end',
  minWidth: rem(56),
  [theme.breakpoints.down('sm')]: { minWidth: 0 },
}));

export const Face = styled('span', { shouldForwardProp: (p) => p !== '$bg' && p !== '$empty' })<{ $bg?: string; $empty?: boolean }>(
  ({ theme, $bg, $empty }) => ({
    display: 'grid',
    placeItems: 'center',
    width: rem(30),
    height: rem(30),
    boxSizing: 'border-box',
    borderRadius: '50%',
    overflow: 'hidden',
    '& + &': { marginLeft: rem(-8) },
    '& img': { width: '100%', height: '100%', objectFit: 'cover' },
    ...($empty
      ? { border: `1.5px dashed ${alpha(theme.palette.text.primary, 0.3)}`, color: muted(theme), fontSize: rem(17), fontWeight: Bold._500 }
      : { fontSize: rem(12), fontWeight: Bold._700, backgroundColor: $bg, color: floowColors.white, border: `2px solid ${theme.palette.colors.white}` }),
  })
);

export const Chevron = styled('span', { shouldForwardProp: (p) => p !== '$open' })<{ $open?: boolean }>(({ theme, $open }) => ({
  flex: 'none',
  display: 'grid',
  color: alpha(theme.palette.text.primary, 0.36),
  transition: `transform .2s ${SMOOTH}`,
  transform: $open ? 'rotate(90deg)' : 'none',
}));

export const Grip = styled('button')(({ theme }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  width: rem(46),
  height: rem(46),
  marginRight: rem(10),
  padding: 0,
  border: 0,
  borderRadius: rem(12),
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  color: theme.palette.text.primary,
  cursor: 'grab',
  touchAction: 'none',
  ...focusRing(theme),
}));

export const MoveRow = styled(Box)({ display: 'flex', alignItems: 'center', '& > :first-of-type': { flex: 1, minWidth: 0 } });

export const UnderList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(10),
  marginTop: rem(16),
  color: muted(theme),
  fontSize: rem(15),
  fontWeight: Bold._500,
}));

export const Empty = styled(Box)(({ theme }) => ({
  display: 'grid',
  justifyItems: 'center',
  gap: rem(6),
  padding: `${rem(36)} ${rem(22)}`,
  textAlign: 'center',
  color: muted(theme),
  fontSize: rem(15.5),
  '& strong': { color: theme.palette.text.primary, fontSize: rem(18) },
  '& button': { marginTop: rem(10) },
}));

// ── An open step ─────────────────────────────────────────────────────────────

export const Opened = styled(Box, { shouldForwardProp: (p) => p !== '$sheet' })<{ $sheet?: boolean }>(({ $sheet }) => ({
  padding: $sheet ? 0 : `0 ${rem(20)} ${rem(20)} ${rem(64)}`,
  animation: $sheet ? 'none' : `${openDown} .24s ${SMOOTH}`,
  ...calm,
}));

export const Part = styled(Box)(({ theme }) => ({ borderTop: `1px solid ${theme.palette.divider}` }));

export const PartButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  width: '100%',
  minHeight: rem(56),
  padding: `${rem(8)} 0`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '&:hover .act': { backgroundColor: alpha(theme.palette.text.primary, 0.11) },
  ...focusRing(theme),
  [theme.breakpoints.down('sm')]: { minHeight: rem(64) },
}));

export const PartLabel = styled('span')(({ theme }) => ({
  flex: 'none',
  width: rem(104),
  color: muted(theme),
  fontSize: rem(15),
  fontWeight: Bold._500,
  [theme.breakpoints.down('sm')]: { width: rem(88) },
}));

export const PartValue = styled('span')({
  flex: 1,
  minWidth: 0,
  fontSize: rem(15.5),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  overflowWrap: 'anywhere',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
});

export const PartAct = styled('span')(({ theme }) => ({
  flex: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: rem(34),
  padding: `0 ${rem(13)}`,
  borderRadius: rem(10),
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  fontSize: rem(14),
  fontWeight: Bold._600,
  transition: 'background-color .14s',
}));

export const PartBody = styled(Box)({ padding: `${rem(2)} 0 ${rem(16)}`, animation: `${openDown} .2s ${SMOOTH}`, ...calm });

export const StepActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(10),
  paddingTop: rem(16),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

export const Ask = styled(Box)(({ theme }) => ({
  display: 'grid',
  gap: rem(12),
  padding: rem(16),
  borderRadius: rem(16),
  backgroundColor: alpha(theme.palette.text.primary, 0.045),
  color: muted(theme),
  fontSize: rem(15),
  lineHeight: 1.45,
  '& strong': { display: 'block', color: theme.palette.text.primary, fontSize: rem(16.5) },
}));

export const Row = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(10) });

export const Field = styled('input')(({ theme }) => ({
  width: '100%',
  height: rem(48),
  boxSizing: 'border-box',
  padding: `0 ${rem(13)}`,
  border: 0,
  borderRadius: rem(12),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.22)}`,
  fontFamily: 'inherit',
  // Otherwise the calendar icon in a date box is black on dark
  colorScheme: theme.palette.mode,
  // Smaller than 16px makes an iPhone zoom in when the box is tapped
  fontSize: rem(16),
  fontWeight: Bold._500,
  '&:focus': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 1 },
}));

export const TextField = styled(Field)({ height: 'auto', minHeight: rem(96), padding: rem(13), resize: 'vertical', lineHeight: 1.45 }).withComponent(
  'textarea'
);

export const Label = styled('label')(({ theme }) => ({
  display: 'grid',
  gap: rem(6),
  color: theme.palette.text.primary,
  fontSize: rem(14.5),
  fontWeight: Bold._600,
}));

export const TimeGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: rem(16),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
}));

export const TimeInputs = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  color: muted(theme),
  fontWeight: Bold._500,
  '& label': { flex: 1, minWidth: 0, maxWidth: rem(110), display: 'grid', gap: rem(4), fontSize: rem(14.5) },
}));

// ── Choosing workers ─────────────────────────────────────────────────────────

export const WorkerGrid = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8), maxHeight: rem(280), overflowY: 'auto', padding: rem(2) });

export const WorkerChip = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(46),
  maxWidth: '100%',
  padding: `0 ${rem(16)} 0 ${rem(8)}`,
  gap: rem(9),
  borderRadius: rem(23),
  backgroundColor: $on ? alpha(LIME, isDark(theme) ? 0.2 : 0.26) : theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: $on ? `0 0 0 1.5px ${isDark(theme) ? LIME : INK}` : `0 0 0 1px ${alpha(theme.palette.text.primary, 0.16)}`,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  textAlign: 'left',
  '& svg': { fontSize: rem(18) },
  ...focusRing(theme),
}));

// ── Customer and money ───────────────────────────────────────────────────────

export const MapBox = styled(ButtonBase)(({ theme }) => ({
  display: 'block',
  position: 'relative',
  width: '100%',
  height: rem(140),
  backgroundColor: isDark(theme) ? '#2A2F36' : '#EAF0E4',
  '& > .pin': { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: INK, opacity: 0.55 },
  '& > .map': { position: 'absolute', inset: 0, pointerEvents: 'none' },
  ...focusRing(theme),
}));

export const CardBody = styled(Box)(({ theme }) => ({
  padding: `${rem(20)} ${rem(22)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(16)}` },
}));

export const PersonName = styled('h2')(({ theme }) => ({
  margin: 0,
  fontSize: rem(22),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  letterSpacing: '-0.022em',
  overflowWrap: 'anywhere',
  [theme.breakpoints.down('sm')]: { fontSize: rem(18) },
}));

export const Muted = styled('p')(({ theme }) => ({
  margin: `${rem(4)} 0 0`,
  color: muted(theme),
  fontSize: rem(15),
  lineHeight: 1.4,
  fontWeight: Bold._500,
}));

export const Reach = styled(Box)({ display: 'flex', gap: rem(8), marginTop: rem(16) });

/** Works as a link (call, email, directions) or a button (add what's missing) */
export const ReachButton = styled('a', { shouldForwardProp: (p) => p !== '$main' && p !== 'as' })<{ $main?: boolean }>(({ theme, $main }) => ({
  flex: 1,
  minWidth: 0,
  height: rem(62),
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(4),
  textAlign: 'center',
  whiteSpace: 'nowrap',
  padding: 0,
  border: 0,
  borderRadius: rem(14),
  cursor: 'pointer',
  backgroundColor: $main ? (isDark(theme) ? LIME : INK) : 'transparent',
  color: $main ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  boxShadow: $main ? 'none' : hairline(theme),
  fontFamily: 'inherit',
  fontSize: rem(14),
  lineHeight: 1,
  fontWeight: Bold._600,
  textDecoration: 'none',
  transition: 'box-shadow .14s, transform .1s',
  '&:hover': $main ? { opacity: 0.9 } : { boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.28)}` },
  '&:active': { transform: 'scale(.98)' },
  '& svg': { fontSize: rem(20) },
  ...focusRing(theme),
  ...calm,
}));

/** Phone: the customer in one line, with round buttons */
export const PersonRow = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(8), '& > div': { flex: 1, minWidth: 0 } });

export const RoundButton = styled(ReachButton)({ flex: 'none', width: rem(46), height: rem(46), borderRadius: '50%' });

export const Money = styled(Box, { shouldForwardProp: (p) => p !== '$first' })<{ $first: boolean }>(({ theme, $first }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: rem(12),
  marginTop: $first ? 0 : rem(20),
  paddingTop: rem(18),
  paddingBottom: rem(18),
  borderTop: $first ? 'none' : `1px solid ${theme.palette.divider}`,
}));

export const Amount = styled('div', { shouldForwardProp: (p) => p !== '$empty' })<{ $empty: boolean }>(({ theme, $empty }) => ({
  marginTop: rem(2),
  fontSize: rem($empty ? 19 : 34),
  lineHeight: $empty ? 1.4 : 1.1,
  fontWeight: Bold._700,
  letterSpacing: $empty ? '-0.01em' : '-0.04em',
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
  [theme.breakpoints.down('sm')]: { fontSize: rem($empty ? 18 : 26) },
}));

export const LinkRow = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(8),
  width: '100%',
  minHeight: rem(54),
  borderTop: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  textAlign: 'left',
  '& > :first-of-type': { flex: 1, minWidth: 0 },
  ...focusRing(theme),
}));

export const LinkValue = styled('span')(({ theme }) => ({
  color: muted(theme),
  fontSize: rem(15),
  fontWeight: Bold._500,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}));

/** "Not added", in amber */
export const MissingTag = styled('span')(({ theme }) => ({
  flex: 'none',
  padding: `${rem(4)} ${rem(10)}`,
  borderRadius: rem(20),
  backgroundColor: isDark(theme) ? 'rgba(246,197,107,.16)' : '#FDF0D5',
  color: isDark(theme) ? '#F6C56B' : '#7A4300',
  fontSize: rem(14),
  fontWeight: Bold._600,
}));

// ── Side panel and phone sheet ───────────────────────────────────────────────

export const Panel = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    width: rem(600),
    maxWidth: '100%',
    boxSizing: 'border-box',
    backgroundColor: theme.palette.background.default,
    backgroundImage: 'none',
    [theme.breakpoints.down('sm')]: { width: '100%', height: '100dvh' },
  },
}));

export const PanelHead = styled(Box)(({ theme }) => ({
  position: 'sticky',
  top: 0,
  zIndex: 3,
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: `${rem(16)} ${rem(22)}`,
  backgroundColor: theme.palette.background.default,
  borderBottom: `1px solid ${theme.palette.divider}`,
  '& h2': { flex: 1, minWidth: 0, margin: 0, fontSize: rem(21), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  [theme.breakpoints.down('sm')]: { padding: `${rem(10)} ${rem(16)}` },
}));

/** Takes no room of its own, and stays in the corner while the panel scrolls */
export const FloatingClose = styled(Box)(({ theme }) => ({
  position: 'sticky',
  top: 0,
  zIndex: 4,
  height: 0,
  display: 'flex',
  justifyContent: 'flex-end',
  '& > button': {
    width: rem(46),
    height: rem(46),
    borderRadius: '50%',
    margin: `${rem(18)} ${rem(18)} 0 0`,
    backgroundColor: theme.palette.colors.white,
    color: theme.palette.text.primary,
    boxShadow: `${hairline(theme)}, 0 4px 14px -4px rgba(20,23,28,.3)`,
    '&:hover': { backgroundColor: theme.palette.colors.white, boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.28)}` },
  },
  [theme.breakpoints.down('sm')]: { '& > button': { margin: `${rem(14)} ${rem(14)} 0 0` } },
}));

export const PanelBleed = styled(Box)({ flex: '1 0 auto' });

export const PanelBody = styled(Box)(({ theme }) => ({
  flex: 1,
  padding: rem(22),
  [theme.breakpoints.down('sm')]: { padding: `${rem(12)} ${rem(16)} ${rem(24)}` },
}));

/** Phone: the step's main button stays within reach of a thumb */
export const PanelFoot = styled(Box)(({ theme }) => ({
  position: 'sticky',
  bottom: 0,
  zIndex: 3,
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: '1fr',
  gap: rem(10),
  padding: `${rem(12)} ${rem(16)} calc(${rem(12)} + env(safe-area-inset-bottom))`,
  backgroundColor: theme.palette.background.default,
  borderTop: `1px solid ${theme.palette.divider}`,
  '& > button': { minHeight: rem(52), fontSize: rem(16) },
}));

// ── Jumping between steps ────────────────────────────────────────────────────

export const StepBarBox = styled(Box)({ minWidth: 0 });

export const StepBarRow = styled(Box)({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  overflowX: 'auto',
  padding: `${rem(3)} ${rem(3)}`,
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
});

export const StepBarAll = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 'none',
  minHeight: rem(44),
  marginRight: rem(10),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(22),
  backgroundColor: $on ? (isDark(theme) ? LIME : INK) : 'transparent',
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  boxShadow: $on ? 'none' : `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.16)}`,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  ...focusRing(theme),
}));

export const StepBarStep = styled(ButtonBase, { shouldForwardProp: (p) => !['$on', '$first', '$reached'].includes(String(p)) })<{
  $on: boolean;
  $first: boolean;
  $reached: boolean;
}>(({ theme, $on, $first, $reached }) => ({
  position: 'relative',
  flex: `1 0 ${rem(38)}`,
  maxWidth: rem(110),
  // Wider for a thumb; the row slides sideways there
  [theme.breakpoints.down('sm')]: { flexBasis: rem(46) },
  height: rem(48),
  borderRadius: rem(12),
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.05) },
  // The line from the step before
  ...(!$first && {
    '&::before': {
      content: '""',
      position: 'absolute',
      top: '50%',
      left: '-50%',
      width: '100%',
      height: 2,
      marginTop: -1,
      backgroundColor: $reached ? theme.palette.text.primary : alpha(theme.palette.text.primary, 0.14),
      // Stops at the edge of each circle
      clipPath: `inset(0 ${rem(17)})`,
    },
  }),
  // The chosen step wears a ring
  ...($on && {
    '&::after': {
      content: '""',
      position: 'absolute',
      zIndex: 3,
      width: rem(40),
      height: rem(40),
      boxSizing: 'border-box',
      borderRadius: '50%',
      border: `2.5px solid ${isDark(theme) ? floowColors.white : INK}`,
      pointerEvents: 'none',
    },
  }),
  '& > span': { boxShadow: 'none' },
  '& > .dot': {
    position: 'absolute',
    zIndex: 4,
    top: rem(5),
    left: `calc(50% + ${rem(7)})`,
    width: rem(13),
    height: rem(13),
    boxSizing: 'border-box',
    borderRadius: '50%',
    border: `2px solid ${theme.palette.colors.white}`,
    backgroundColor: '#2563EB',
  },
  ...focusRing(theme),
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -1 },
}));

export const StepBarName = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(44),
  '& > div:first-of-type': { flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: rem(10), fontSize: rem(15), color: muted(theme) },
  '& > div:first-of-type b': {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: theme.palette.text.primary,
    fontSize: rem(16),
    fontWeight: Bold._700,
  },
  '& > div:first-of-type > span': { flex: 'none' },
}));
