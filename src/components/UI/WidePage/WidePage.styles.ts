import { Box, styled } from '@mui/material';
import { rem } from '../Typography/utility';

export const Page = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(1320),
  margin: '0 auto',
  boxSizing: 'border-box',
  padding: `${rem(20)} ${rem(16)} ${rem(32)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(14)} ${rem(8)} ${rem(24)}` },
}));
