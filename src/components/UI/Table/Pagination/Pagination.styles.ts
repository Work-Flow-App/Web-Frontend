import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';

export const PaginationContainer = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem', // 8px spacing between buttons
  padding: 0,
}));

export const EllipsisContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '0.5rem 0.75rem',
  color: theme.palette.colors.grey_600,
  fontSize: '0.875rem',
  fontFamily: 'Inter, sans-serif',
  userSelect: 'none',
}));

/** On a phone a row of numbers doesn't fit, so it says where you are instead */
export const PageNumbers = styled(Box)(({ theme }) => ({ display: 'flex', alignItems: 'center', gap: '0.5rem', [theme.breakpoints.down('sm')]: { display: 'none' } }));
export const WhichPage = styled(Box)(({ theme }) => ({ display: 'none', padding: '0 0.5rem', fontSize: '0.875rem', color: theme.palette.colors.grey_600, [theme.breakpoints.down('sm')]: { display: 'block' } }));
