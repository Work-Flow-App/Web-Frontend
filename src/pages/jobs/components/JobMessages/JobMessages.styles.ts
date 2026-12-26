import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { muted } from '../JobOverview/JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const focusRing = (theme: Theme) => ({
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
});
const soft = (theme: Theme) => (isDark(theme) ? alpha(floowColors.white, 0.08) : '#F1F3EE');

export const Layout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 290px',
  alignItems: 'start',
  gap: rem(22),
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));

/** The conversation keeps to the screen's height, so the box to write in never scrolls away */
export const Chat = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  height: `clamp(${rem(460)}, calc(100dvh - ${rem(270)}), ${rem(980)})`,
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.12 : 0.07)}, 0 18px 40px -28px rgba(20,23,28,.28)`,
  overflow: 'hidden',
  // Phone: no card, the conversation is the screen
  [theme.breakpoints.down('sm')]: {
    height: `clamp(${rem(400)}, calc(100dvh - ${rem(252)}), ${rem(980)})`,
    margin: `${rem(-16)} ${rem(-14)} ${rem(-28)}`,
    borderRadius: 0,
    boxShadow: 'none',
  },
}));

export const ChatHead = styled(Box)(({ theme }) => ({
  flex: 'none',
  padding: `${rem(12)} ${rem(18)} ${rem(4)}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(4)} ${rem(11)} 0` },
}));

export const Feed = styled(Box)(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: rem(22),
  display: 'flex',
  flexDirection: 'column',
  gap: rem(20),
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(16)} ${rem(14)}`, gap: rem(18) },
}));

export const FeedNote = styled(Box)(({ theme }) => ({
  margin: 'auto',
  maxWidth: rem(360),
  display: 'grid',
  justifyItems: 'center',
  gap: rem(6),
  textAlign: 'center',
  color: muted(theme),
  fontSize: rem(15.5),
  lineHeight: 1.45,
  '& strong': { color: theme.palette.text.primary, fontSize: rem(18) },
  '& button': { marginTop: rem(10) },
}));

export const Alert = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(12),
  padding: `${rem(6)} ${rem(18)}`,
  backgroundColor: isDark(theme) ? 'rgba(246,197,107,.16)' : '#FDF0D5',
  color: isDark(theme) ? '#F6C56B' : '#7A4300',
  fontSize: rem(15),
  fontWeight: Bold._600,
}));

export const StepLine = styled('h3')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  margin: `${rem(4)} 0`,
  color: muted(theme),
  fontSize: rem(14.5),
  lineHeight: 1.3,
  fontWeight: Bold._600,
  textAlign: 'center',
  '&::before, &::after': { content: '""', flex: '1 1 12px', height: 1, backgroundColor: theme.palette.divider },
}));

export const Line = styled('article', { shouldForwardProp: (p) => p !== '$mine' && p !== '$follows' })<{ $mine: boolean; $follows: boolean }>(
  ({ theme, $mine, $follows }) => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: rem(10),
    maxWidth: '80%',
    ...($mine && { alignSelf: 'flex-end' }),
    ...($follows && { marginTop: rem(-12) }),
    '& > .face': { flex: 'none', width: rem(36), '& > span': { width: rem(36), height: rem(36), fontSize: rem(14), borderWidth: 0 } },
    [theme.breakpoints.down('sm')]: { maxWidth: $mine ? '90%' : '96%' },
  })
);

export const LineBody = styled(Box, { shouldForwardProp: (p) => p !== '$mine' })<{ $mine: boolean }>(({ $mine }) => ({
  minWidth: 0,
  display: 'grid',
  gap: rem(5),
  justifyItems: $mine ? 'end' : 'start',
  ...($mine && { '& > div': { justifyContent: 'flex-end' } }),
}));

export const Meta = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: `${rem(3)} ${rem(8)}`,
  color: muted(theme),
  fontSize: rem(14.5),
  lineHeight: 1.4,
  '& b': { color: theme.palette.text.primary, fontWeight: Bold._700 },
}));

export const TypeTag = styled('span')(({ theme }) => ({
  display: 'inline-block',
  padding: `${rem(1)} ${rem(8)}`,
  borderRadius: rem(20),
  boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.18)}`,
  color: theme.palette.text.primary,
  fontSize: rem(13),
  fontWeight: Bold._600,
}));

export const BubbleRow = styled(Box, { shouldForwardProp: (p) => p !== '$mine' })<{ $mine: boolean }>(({ $mine }) => ({
  display: 'flex',
  flexDirection: $mine ? 'row-reverse' : 'row',
  alignItems: 'center',
  gap: rem(2),
  minWidth: 0,
  maxWidth: '100%',
  // With a mouse, the menu button waits until the message is pointed at. On a touch screen it's always there.
  '@media (hover: hover)': {
    '& .more': { opacity: 0 },
    '&:hover .more, & .more:focus-visible, & .more[aria-expanded=true]': { opacity: 1 },
  },
}));

export const Bubble = styled(Box, { shouldForwardProp: (p) => p !== '$mine' })<{ $mine: boolean }>(({ theme, $mine }) => ({
  minWidth: 0,
  padding: `${rem(12)} ${rem(16)}`,
  borderRadius: $mine ? `${rem(18)} ${rem(5)} ${rem(18)} ${rem(18)}` : `${rem(5)} ${rem(18)} ${rem(18)} ${rem(18)}`,
  backgroundColor: $mine ? (isDark(theme) ? '#3A414A' : INK) : soft(theme),
  color: $mine ? floowColors.white : theme.palette.text.primary,
  fontSize: rem(16),
  lineHeight: 1.45,
  fontWeight: Bold._500,
  overflowWrap: 'anywhere',
  '&.plain': { whiteSpace: 'pre-wrap' },
  '& p': { margin: 0 },
  '& p + p, & ul, & ol': { margin: `${rem(6)} 0 0` },
  '& ul, & ol': { paddingLeft: rem(22) },
  '& a': { color: 'inherit' },
}));

export const MoreButton = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(40),
  height: rem(40),
  borderRadius: '50%',
  color: muted(theme),
  transition: 'opacity .12s',
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.07), color: theme.palette.text.primary },
  '& svg': { fontSize: rem(20) },
  ...focusRing(theme),
}));

export const FileRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minWidth: 0,
  padding: `${rem(10)} ${rem(10)} ${rem(10)} ${rem(16)}`,
  borderRadius: `${rem(5)} ${rem(18)} ${rem(18)} ${rem(18)}`,
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  fontSize: rem(15.5),
  '& > svg': { flex: 'none', color: isDark(theme) ? LIME : floowColors.brand.limeText },
  '& > div': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontWeight: Bold._600, overflowWrap: 'anywhere' },
}));

export const SmallButton = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  minHeight: rem(44),
  padding: `0 ${rem(16)}`,
  borderRadius: rem(12),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(14.5),
  fontWeight: Bold._600,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.08)}`,
  '&:hover': { boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.28)}` },
  ...focusRing(theme),
}));

export const Photos = styled(Box, { shouldForwardProp: (p) => p !== '$count' })<{ $count: number }>(({ theme, $count }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${Math.min(2, $count)}, minmax(0, 200px))`,
  gap: rem(8),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: `repeat(${Math.min(2, $count)}, minmax(0, ${$count === 1 ? 220 : 140}px))` },
}));

export const Photo = styled('figure')(({ theme }) => ({
  position: 'relative',
  margin: 0,
  minWidth: 0,
  '& > button.open': {
    display: 'block',
    position: 'relative',
    width: '100%',
    aspectRatio: '4 / 3',
    borderRadius: rem(14),
    overflow: 'hidden',
    backgroundColor: soft(theme),
    color: muted(theme),
    fontFamily: 'inherit',
    fontSize: rem(14),
    ...focusRing(theme),
  },
  '& img': { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
  '& figcaption': { marginTop: rem(5), color: theme.palette.text.primary, fontSize: rem(15), lineHeight: 1.4, overflowWrap: 'anywhere' },
  '& .more': { position: 'absolute', top: rem(6), right: rem(6), backgroundColor: 'rgba(20,23,28,.72)', color: floowColors.white },
  '& .more:hover': { backgroundColor: INK, color: floowColors.white },
  '@media (hover: hover)': {
    '& .more': { opacity: 0 },
    '&:hover .more, & .more:focus-visible, & .more[aria-expanded=true]': { opacity: 1 },
  },
}));

export const PhotoTag = styled('span')({
  position: 'absolute',
  left: rem(8),
  bottom: rem(8),
  padding: `${rem(3)} ${rem(9)}`,
  borderRadius: rem(8),
  backgroundColor: 'rgba(20,23,28,.84)',
  color: floowColors.white,
  fontSize: rem(13),
  lineHeight: 1.4,
  fontWeight: Bold._600,
});

// ── Writing ──────────────────────────────────────────────────────────────────

export const Write = styled(Box)(({ theme }) => ({
  position: 'relative',
  flex: 'none',
  padding: `${rem(6)} ${rem(18)} ${rem(18)}`,
  borderTop: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(2)} ${rem(14)} ${rem(12)}` },
}));

export const WriteAbout = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  minWidth: 0,
  marginBottom: rem(4),
  '& > .told': { marginLeft: 'auto', color: muted(theme), fontSize: rem(14.5), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& > button:last-of-type': { flex: 'none' },
  [theme.breakpoints.down('sm')]: { justifyContent: 'space-between', '& > .told': { display: 'none' } },
}));

export const WriteRow = styled(Box)({ display: 'flex', alignItems: 'flex-end', gap: rem(8) });

export const WriteField = styled(Box)({ position: 'relative', flex: 1, minWidth: 0, display: 'flex' });
export const WriteBox = styled('textarea')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  boxSizing: 'border-box',
  minHeight: rem(50),
  maxHeight: rem(160),
  padding: `${rem(13)} ${rem(52)} ${rem(13)} ${rem(18)}`,
  border: 0,
  borderRadius: rem(16),
  resize: 'none',
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  // Smaller than 16px makes an iPhone zoom in when the box is tapped
  fontSize: rem(16),
  lineHeight: 1.5,
  fontWeight: Bold._500,
  // Grows with what's typed, where the browser can
  fieldSizing: 'content',
  '&::placeholder': { color: muted(theme), opacity: 1 },
  '&:focus': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 1 },
}));

/** Inside the box, where a name can be added without knowing about @ */
export const AtButton = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  right: rem(3),
  bottom: rem(3),
  width: rem(44),
  height: rem(44),
  borderRadius: rem(13),
  color: muted(theme),
  '&:hover': { color: theme.palette.text.primary },
  ...focusRing(theme),
}));

/** Opens above the box, like the keyboard's own suggestions */
export const Names = styled(Box)(({ theme }) => ({
  position: 'absolute',
  zIndex: 3,
  left: rem(76),
  bottom: `calc(100% - ${rem(44)})`,
  width: `min(${rem(360)}, calc(100% - ${rem(90)}))`,
  maxHeight: rem(300),
  overflowY: 'auto',
  boxSizing: 'border-box',
  padding: rem(7),
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: isDark(theme) ? 'linear-gradient(rgba(255,255,255,.05), rgba(255,255,255,.05))' : 'none',
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, 0.12)}, 0 30px 50px -24px rgba(20,23,28,.55)`,
  '& p': { margin: 0, padding: `${rem(13)} ${rem(12)}`, color: muted(theme), fontSize: rem(15.5) },
  [theme.breakpoints.down('sm')]: { left: rem(10), right: rem(10), width: 'auto', maxHeight: rem(270) },
}));
export const Name = styled(ButtonBase)(({ theme }) => ({
  justifyContent: 'flex-start',
  gap: rem(12),
  width: '100%',
  minHeight: rem(54),
  padding: `${rem(5)} ${rem(11)}`,
  borderRadius: rem(13),
  fontFamily: 'inherit',
  textAlign: 'left',
  '&[aria-selected=true]': { backgroundColor: soft(theme) },
  '& > span:first-of-type': { flex: 'none', width: rem(36), height: rem(36), fontSize: rem(14) },
  '& > span:last-child': { minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(16), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.02em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', color: muted(theme), fontSize: rem(14.5), lineHeight: 1.3 },
}));
/** Someone named in a message */
export const Named = styled('b', { shouldForwardProp: (p) => p !== '$mine' })<{ $mine: boolean }>(({ theme, $mine }) => ({
  padding: `${rem(1)} ${rem(5)}`,
  margin: `0 ${rem(-1)}`,
  borderRadius: rem(6),
  backgroundColor: $mine ? LIME : alpha(LIME, isDark(theme) ? 0.24 : 0.42),
  color: $mine ? INK : 'inherit',
  fontWeight: Bold._600,
  boxDecorationBreak: 'clone',
}));

export const RoundButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$main' })<{ $main?: boolean }>(({ theme, $main }) => ({
  flex: 'none',
  width: rem(50),
  height: rem(50),
  borderRadius: '50%',
  backgroundColor: $main ? LIME : 'transparent',
  color: $main ? INK : theme.palette.text.primary,
  boxShadow: $main ? 'none' : `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.16)}`,
  '&[aria-disabled=true]': { opacity: 0.5, cursor: 'default' },
  ...focusRing(theme),
}));

export const EditBox = styled(Box)({ display: 'grid', gap: rem(10), width: `min(${rem(460)}, 100%)`, minWidth: `min(${rem(300)}, 70vw)` });

// ── Photos and files, people ─────────────────────────────────────────────────

export const Aside = styled('aside')(({ theme }) => ({
  padding: rem(22),
  borderRadius: rem(20),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.12 : 0.07)}, 0 18px 40px -28px rgba(20,23,28,.28)`,
  '& h2': { margin: `0 0 ${rem(12)}`, fontSize: rem(18), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.015em' },
  '& section + section': { marginTop: rem(18), paddingTop: rem(18), borderTop: `1px solid ${theme.palette.divider}` },
  // A phone shows the photos in the conversation already
  [theme.breakpoints.down('md')]: { display: 'none' },
}));

export const AsidePhotos = styled(Box)({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: rem(8) });

export const AsideFile = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(12),
  width: '100%',
  minHeight: rem(56),
  textAlign: 'left',
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  '& > svg': { flex: 'none', color: isDark(theme) ? LIME : floowColors.brand.limeText },
  '& > span': { minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(15.5), fontWeight: Bold._600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  '& small': { color: muted(theme), fontSize: rem(14.5) },
  ...focusRing(theme),
}));

export const PersonLine = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(48),
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '& > span:first-of-type': { flex: 'none', width: rem(36), height: rem(36), fontSize: rem(14), borderWidth: 0 },
});
