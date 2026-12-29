import { Box, ButtonBase, alpha, styled } from '@mui/material';
import { rem, Bold } from '../Typography/utility';
import { brandFocusColor } from '../../../theme/brandSurfaces';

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
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
