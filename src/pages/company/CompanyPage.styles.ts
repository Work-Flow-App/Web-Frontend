import { Box, styled } from '@mui/material';
import { rem } from '../../components/UI/Typography/utility';

export const PageContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100%',
  width: '100%',
  maxWidth: rem(1840),
  margin: '0 auto',
  backgroundColor: theme.palette.colors?.grey_50 || theme.palette.background.default,
  padding: rem(40),
  boxSizing: 'border-box',
  [theme.breakpoints.down('xl')]: {
    padding: rem(32),
  },
  [theme.breakpoints.down('lg')]: {
    padding: rem(24),
  },
  [theme.breakpoints.down('sm')]: {
    padding: rem(16),
  },
}));
