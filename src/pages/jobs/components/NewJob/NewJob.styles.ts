import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { Card, NextPanel } from '../JobOverview/JobOverview.styles';
import { isDark, muted } from '../../../../theme/styleHelpers';

const { lime: LIME, ink: INK } = floowColors.brand;
const focusRing = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const on = (theme: Theme) => ({ back: isDark(theme) ? LIME : INK, front: isDark(theme) ? INK : floowColors.white });

/** The list of lines. Its corners are on the lines, so address suggestions can hang out below it. */
export const Lines = styled(Card)({
  overflow: 'visible',
  // Room for the bar at the top when a line is scrolled to
  '& > ol > li': { scrollMarginTop: rem(64) },
  '& > ol > li:first-of-type': { borderRadius: `${rem(20)} ${rem(20)} 0 0` },
  '& > ol > li:last-of-type': { borderRadius: `0 0 ${rem(20)} ${rem(20)}` },
});

/** On a phone the panel stays in reach, just above the menu at the bottom */
export const Panel = styled(NextPanel)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: { position: 'sticky', bottom: `calc(${rem(74)} + env(safe-area-inset-bottom))`, zIndex: 3, marginTop: rem(16), padding: `${rem(15)} ${rem(16)} ${rem(16)}` },
}));
export const PanelButtons = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(8),
  marginTop: rem(14),
  '& > button': { minHeight: rem(50) },
  [theme.breakpoints.down('sm')]: { marginTop: rem(11), '& > button': { flex: '1 1 auto' } },
}));

export const LineBody = styled(Box)(({ theme }) => ({
  padding: `${rem(2)} ${rem(24)} ${rem(24)} ${rem(64)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(2)} ${rem(14)} ${rem(20)} ${rem(16)}` },
}));

export const Says = styled('span', { shouldForwardProp: (p) => p !== '$needed' })<{ $needed: boolean }>(({ theme, $needed }) => ({
  flex: '0 1 auto',
  display: 'block',
  minWidth: 0,
  maxWidth: '58%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: $needed ? (isDark(theme) ? '#F6C56B' : '#8A4B00') : muted(theme),
  fontSize: rem(15.5),
  lineHeight: 1.35,
  fontWeight: $needed ? Bold._600 : Bold._500,
  [theme.breakpoints.down('sm')]: { maxWidth: 'none', marginTop: rem(1), fontSize: rem(15) },
}));

export const Options = styled(Box)({ '& > button:first-of-type': { borderTop: 0 } });
export const Option = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(12),
  width: '100%',
  minHeight: rem(56),
  padding: `${rem(8)} ${rem(2)}`,
  borderTop: `1px solid ${theme.palette.divider}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  '@media (hover: hover)': { '&:hover b': { textDecoration: 'underline', textDecorationColor: LIME, textDecorationThickness: 2, textUnderlineOffset: 4 } },
  '& .words': { flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: rem(18) },
  '& b': { flex: '0 0 36%', fontSize: rem(16.5), lineHeight: 1.3, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& b:only-child': { flex: 1 },
  '& .more': { minWidth: 0, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._500, overflowWrap: 'anywhere' },
  '& > svg': { flex: 'none' },
  ...focusRing(theme),
  [theme.breakpoints.down('lg')]: { '& .words': { display: 'block' }, '& b, & .more': { display: 'block' } },
}));

/** The square with a tick, for a line where more than one can be picked */
export const Tick = styled('span', { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 'none',
  display: 'grid',
  placeItems: 'center',
  width: rem(24),
  height: rem(24),
  boxSizing: 'border-box',
  borderRadius: rem(7),
  border: `1.5px solid ${$on ? on(theme).back : alpha(theme.palette.text.primary, 0.42)}`,
  backgroundColor: $on ? on(theme).back : 'transparent',
  color: on(theme).front,
  '& svg': { fontSize: rem(18), visibility: $on ? 'visible' : 'hidden' },
}));

export const Fields = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(20), '& input': { colorScheme: theme.palette.mode } }));
export const TwoFields = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(12),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
/** The name of a box, with what's wrong next to it */
export const FieldName = styled('span')(({ theme }) => ({
  display: 'block',
  marginBottom: rem(8),
  color: theme.palette.text.primary,
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  '& em': { marginLeft: rem(9), fontStyle: 'normal', fontWeight: Bold._600, color: isDark(theme) ? '#F6C56B' : '#8A4B00' },
}));
export const Choices = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(8) });
export const Choice = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(46),
  maxWidth: '100%',
  padding: `${rem(6)} ${rem(17)}`,
  borderRadius: rem(12),
  boxShadow: `0 0 0 1px ${$on ? on(theme).back : alpha(theme.palette.text.primary, 0.24)}`,
  backgroundColor: $on ? on(theme).back : theme.palette.colors.white,
  color: $on ? on(theme).front : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  textAlign: 'left',
  ...focusRing(theme),
}));

/** The address search is shared with the maps; here it looks like the other boxes */
export const Finder = styled(Box)(({ theme }) => ({
  '& .MuiOutlinedInput-root': { minHeight: rem(48), borderRadius: rem(12), backgroundColor: theme.palette.colors.white, fontFamily: 'inherit', fontSize: rem(16), fontWeight: Bold._500 },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.text.primary, 0.24) },
  '& .MuiAutocomplete-popper': { zIndex: 5 },
}));

/** Goes on to the next line. Dark, so the panel keeps the only green button. */
export const NextButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(24)}`,
  borderRadius: rem(12),
  backgroundColor: isDark(theme) ? floowColors.white : INK,
  color: isDark(theme) ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._700,
  ...focusRing(theme),
}));
export const After = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(10), marginTop: rem(18) });
/** A link inside a sentence */
export const InText = styled('button')(({ theme }) => ({ minHeight: rem(44), padding: `0 ${rem(4)}`, border: 0, background: 'none', color: theme.palette.text.primary, font: 'inherit', fontWeight: Bold._700, textDecoration: 'underline', textUnderlineOffset: rem(4), cursor: 'pointer' }));
export const Quiet = styled('p')(({ theme }) => ({ margin: `0 0 ${rem(12)}`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500 }));

/** Someone who is already picked, with a way to change it */
export const Picked = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minHeight: rem(56),
  '& > div': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', color: theme.palette.text.primary, fontSize: rem(16.5), fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& span': { color: muted(theme), fontSize: rem(15.5), fontWeight: Bold._500, overflowWrap: 'anywhere' },
}));
export const Payer = styled(Box)(({ theme }) => ({ marginTop: rem(16), paddingTop: rem(8), borderTop: `1px solid ${theme.palette.divider}` }));

export const Where = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: rem(150),
  borderRadius: `${rem(20)} ${rem(20)} 0 0`,
  overflow: 'hidden',
  backgroundColor: isDark(theme) ? '#2A2F36' : '#EAF0E4',
  '& > .pin': { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: isDark(theme) ? floowColors.white : INK, opacity: 0.4 },
  '& > .map': { position: 'absolute', inset: 0, pointerEvents: 'none' },
}));
export const Fact = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: rem(14),
  padding: `${rem(15)} 0`,
  borderTop: `1px solid ${theme.palette.divider}`,
  fontSize: rem(15.5),
  '& b': { flex: 'none', fontWeight: Bold._600 },
  '& span': { flex: 1, minWidth: 0, textAlign: 'right', color: muted(theme), fontWeight: Bold._500, overflowWrap: 'anywhere' },
}));
