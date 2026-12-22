import { styled } from '@mui/material/styles';
import { Avatar, ButtonBase } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';

export const Header = styled('header')({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: rem(12),
  marginBottom: rem(24),
});

/** Logo and name together; opens the company page */
export const Identity = styled(ButtonBase)({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  marginRight: 'auto',
  borderRadius: rem(14),
  padding: `${rem(4)} ${rem(12)} ${rem(4)} ${rem(4)}`,
  minWidth: 0,
  textAlign: 'left',
});

export const LOGO_SIZE = 56;

export const Logo = styled(Avatar, { shouldForwardProp: (p) => p !== '$hasImage' })<{ $hasImage: boolean }>(
  ({ theme, $hasImage }) => ({
    width: rem(LOGO_SIZE),
    height: rem(LOGO_SIZE),
    borderRadius: rem(14),
    backgroundColor: $hasImage ? theme.palette.background.paper : theme.palette.primary.main,
    border: `1px solid ${theme.palette.divider}`,
    fontWeight: 800,
    fontSize: rem(20),
    '& img': { objectFit: 'contain', padding: rem(6) },
  })
);

export const Text = styled('div')({ minWidth: 0 });

export const Greeting = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
  fontWeight: 500,
  fontSize: rem(14),
}));

export const CompanyName = styled('h1')(({ theme }) => ({
  margin: 0,
  fontSize: rem(22),
  fontWeight: 800,
  letterSpacing: rem(-0.6),
  lineHeight: 1.2,
  color: theme.palette.text.primary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  [theme.breakpoints.up('md')]: { fontSize: rem(26) },
}));
