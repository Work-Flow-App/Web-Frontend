import { Box, styled } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';

export const MetricsGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  gap: rem(16),
  width: '100%',
  marginBottom: rem(24),
  [theme.breakpoints.down('lg')]: {
    gridTemplateColumns: 'repeat(2, 1fr)',
  },
  [theme.breakpoints.down('sm')]: {
    // Two by two, so the jobs below are one flick away
    gap: rem(10),
  },
}));

// Backward compatibility exports
