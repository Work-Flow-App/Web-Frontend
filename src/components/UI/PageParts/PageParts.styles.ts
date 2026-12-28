import { Box, ButtonBase, alpha, styled } from '@mui/material';
import { Bold, rem } from '../Typography/utility';
import { brandFocusColor } from '../../../theme/brandSurfaces';
import { calm, isDark, muted } from '../../../theme/styleHelpers';
import type { Theme } from '@mui/material/styles';
import { floowColors } from '../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;

/** Hairlines and soft shadows: together they lift a card without a heavy border. */
const hairline = (theme: Theme) => `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.12 : 0.07)}`;

const focusRing = (theme: Theme) => ({
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
});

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

export const Page = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(1360),
  boxSizing: 'border-box',
  margin: '0 auto',
  padding: `${rem(24)} ${rem(32)} ${rem(40)}`,
  [theme.breakpoints.down('lg')]: { padding: `${rem(20)} ${rem(20)} ${rem(32)}` },
  [theme.breakpoints.down('sm')]: { padding: `${rem(8)} ${rem(14)} ${rem(28)}` },
}));

export const Title = styled('h1')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.primary,
  fontSize: rem(34),
  lineHeight: 1.12,
  fontWeight: Bold._700,
  letterSpacing: '-0.035em',
  [theme.breakpoints.down('sm')]: { fontSize: rem(24) },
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
