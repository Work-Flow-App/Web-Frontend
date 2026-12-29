import { styled } from '@mui/material/styles';
import { rem } from '../UI/Typography/utility';

export const Root = styled('div')(({ theme }) => ({
  position: 'fixed',
  left: rem(16),
  right: rem(16),
  bottom: rem(16),
  zIndex: theme.zIndex.snackbar,
  maxWidth: rem(560),
  marginLeft: 'auto',
  padding: rem(16),
  borderRadius: rem(16),
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[8],
  display: 'flex',
  flexDirection: 'column',
  gap: rem(12),
}));

export const Text = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(14),
  lineHeight: 1.5,
  color: theme.palette.text.primary,
}));

export const Actions = styled('div')({
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: rem(8),
});
