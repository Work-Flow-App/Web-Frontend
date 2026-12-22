import { styled, Box, ButtonBase } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { rem } from '../Typography/utility';
import { floowColors } from '../../../theme/colors';

const LIME = floowColors.brand.lime;

export const IconChip = styled(Box)(() => ({
  width: rem(52),
  height: rem(52),
  borderRadius: rem(16),
  display: 'grid',
  placeItems: 'center',
  backgroundColor: floowColors.brand.ink,
  color: LIME,
  '& svg': { fontSize: rem(28) },
}));

export const Title = styled('h2')(({ theme }) => ({
  margin: `${rem(16)} 0 ${rem(6)}`,
  fontSize: rem(20),
  fontWeight: 800,
  lineHeight: 1.25,
  letterSpacing: '-0.01em',
  color: theme.palette.text.primary,
}));

export const Body = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(15),
  lineHeight: 1.5,
  color: theme.palette.text.primary,
}));

export const Hint = styled(Box)(({ theme }) => ({
  marginTop: rem(16),
  padding: `${rem(12)} ${rem(14)}`,
  borderRadius: rem(12),
  backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.08 : 0.05),
  fontSize: rem(13.5),
  lineHeight: 1.5,
  color: alpha(theme.palette.text.primary, 0.78),
}));

export const Actions = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  gap: rem(10),
  marginTop: rem(22),
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column-reverse',
    alignItems: 'stretch',
  },
}));

export const SecondaryButton = styled(ButtonBase)(({ theme }) => ({
  fontFamily: 'inherit',
  fontSize: rem(14),
  fontWeight: 600,
  padding: `${rem(11)} ${rem(18)}`,
  borderRadius: rem(12),
  color: alpha(theme.palette.text.primary, 0.75),
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.06) },
  '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
}));

export const PrimaryButton = styled(ButtonBase)(({ theme }) => ({
  fontFamily: 'inherit',
  fontSize: rem(14),
  fontWeight: 800,
  padding: `${rem(11)} ${rem(22)}`,
  borderRadius: rem(12),
  backgroundColor: LIME,
  color: floowColors.brand.ink,
  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  '&:hover': {
    transform: 'translateY(-1px)',
    boxShadow: `0 ${rem(8)} ${rem(20)} -${rem(6)} ${alpha(LIME, 0.9)}`,
  },
  '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
}));
