import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';

export const TitleHeaderContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '1rem 1.25rem',
  background: theme.palette.colors.white,
  borderBottom: `1px solid ${theme.palette.colors.grey_100}`,
  gap: '1rem',
}));

export const TitleSection = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '1rem',
}));

export const Title = styled(Box)(({ theme }) => ({
  fontSize: '1.125rem', // 18px
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_800,
}));

export const ActionsSection = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '0.5rem',
}));
