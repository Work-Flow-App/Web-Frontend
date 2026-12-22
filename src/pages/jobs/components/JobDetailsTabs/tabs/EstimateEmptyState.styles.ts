import { styled } from '@mui/material/styles';
import { rem } from '../../../../../components/UI/Typography/utility';
import { brandInverse } from '../../../../../theme/brandSurfaces';

export const Wrapper = styled('div')(({ theme }) => ({
  padding: rem(16),
  [theme.breakpoints.up('sm')]: { padding: rem(24) },
}));

export const Box = styled('div')(({ theme }) => ({
  border: `1.5px dashed ${theme.palette.divider}`,
  borderRadius: rem(16),
  textAlign: 'center',
  padding: `${rem(28)} ${rem(20)}`,
  [theme.breakpoints.up('sm')]: { padding: `${rem(36)} ${rem(20)}` },
}));

export const IconTile = styled('div')(({ theme }) => ({
  ...brandInverse(theme),
  width: rem(52),
  height: rem(52),
  borderRadius: rem(16),
  margin: `0 auto ${rem(12)}`,
  display: 'grid',
  placeItems: 'center',
}));

export const Title = styled('h3')({ margin: `0 0 ${rem(4)}`, fontSize: rem(16), fontWeight: 700 });

export const Text = styled('p')(({ theme }) => ({
  fontSize: rem(13),
  color: theme.palette.text.secondary,
  maxWidth: rem(340),
  margin: `0 auto ${rem(16)}`,
  lineHeight: 1.5,
}));

export const addButtonSx = { minHeight: rem(44), mx: 'auto' } as const;
