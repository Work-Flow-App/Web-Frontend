import { styled, alpha } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';
import { brandFocusColor, brandInverse } from '../../../../theme/brandSurfaces';

export const Header = styled(ButtonBase)(({ theme }) => ({
  fontFamily: 'inherit',
  width: '100%',
  justifyContent: 'flex-start',
  gap: rem(8),
  padding: `${rem(10)} ${rem(20)}`,
  minHeight: rem(48),
  textAlign: 'left',
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
}));

export const Title = styled('span')(({ theme }) => ({
  fontFamily: 'inherit',
  fontSize: rem(13),
  fontWeight: 700,
  color: theme.palette.text.primary,
}));

export const Count = styled('span')(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
  padding: `0 ${rem(8)}`,
  borderRadius: 999,
  backgroundColor: alpha(theme.palette.text.primary, 0.07),
}));

export const Knob = styled('span', { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ theme, $open }) => ({
  ...brandInverse(theme),
  marginLeft: 'auto',
  width: rem(24),
  height: rem(24),
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  transform: $open ? 'rotate(180deg)' : 'none',
  transition: 'transform .2s ease',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  '& svg': { fontSize: rem(18) },
}));
