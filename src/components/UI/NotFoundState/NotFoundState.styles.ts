import { styled } from '@mui/material/styles';
import { rem } from '../Typography/utility';

export const Root = styled('section', { shouldForwardProp: (p) => p !== '$fullPage' })<{ $fullPage: boolean }>(
  ({ $fullPage }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: $fullPage ? '70vh' : rem(360),
    padding: `${rem(48)} ${rem(20)}`,
  })
);

export const Content = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  maxWidth: rem(460),
});

/** "404" with the 0 drawn as an accent ring, so the number reads as the brand mark. */
export const Code = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(6),
  marginBottom: rem(28),
  fontSize: rem(112),
  lineHeight: 1,
  fontWeight: 800,
  letterSpacing: '-0.04em',
  color: theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: { fontSize: rem(84) },
}));

export const Ring = styled('span')(({ theme }) => ({
  width: '0.74em',
  height: '0.74em',
  borderRadius: '50%',
  border: `0.17em solid ${theme.palette.buttonColors.primary}`,
  boxSizing: 'border-box',
  display: 'inline-block',
}));

export const IconTile = styled('div')(({ theme }) => ({
  width: rem(64),
  height: rem(64),
  borderRadius: rem(18),
  display: 'grid',
  placeItems: 'center',
  marginBottom: rem(24),
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.buttonColors.primary : theme.palette.text.primary,
  color: theme.palette.mode === 'dark' ? theme.palette.buttonColors.primaryContrast : theme.palette.buttonColors.primary,
  '& svg': { fontSize: rem(30) },
}));

export const Title = styled('h1')(({ theme }) => ({
  margin: 0,
  fontSize: rem(28),
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: '-0.02em',
  color: theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: { fontSize: rem(23) },
}));

export const Message = styled('p')(({ theme }) => ({
  margin: `${rem(12)} 0 0`,
  fontSize: rem(16),
  lineHeight: 1.55,
  color: theme.palette.text.secondary,
}));

export const Actions = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: rem(12),
  marginTop: rem(32),
  flexWrap: 'wrap',
  justifyContent: 'center',
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column-reverse',
    alignSelf: 'stretch',
  },
}));
