import { InputBase, alpha, styled } from '@mui/material';
import { Bold, rem } from '../Typography/utility';
import { muted } from '../../../theme/styleHelpers';
import { brandFocusColor } from '../../../theme/brandSurfaces';

export const MenuSearch = styled(InputBase)(({ theme }) => ({
  display: 'flex',
  margin: `${rem(4)} ${rem(10)} ${rem(8)}`,
  padding: `0 ${rem(14)}`,
  minHeight: rem(46),
  borderRadius: rem(12),
  backgroundColor: alpha(theme.palette.text.primary, 0.06),
  fontFamily: 'inherit',
  fontSize: rem(16),
  '&.Mui-focused': { outline: `2px solid ${brandFocusColor(theme)}` },
}));

export const MenuEmpty = styled('p')(({ theme }) => ({ margin: 0, padding: `${rem(10)} ${rem(18)} ${rem(14)}`, color: muted(theme), fontSize: rem(15.5), fontWeight: Bold._600 }));
