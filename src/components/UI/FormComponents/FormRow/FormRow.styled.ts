import { styled, Box } from '@mui/material';

interface WrapperProps {
  width?: string | number;
  gap?: string | number;
}

export const Wrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'width' && prop !== 'gap',
})<WrapperProps>(({ theme, width, gap }) => ({
  display: 'flex',
  flexDirection: 'row',
  gap: gap || '1rem',
  width: width || '100%',
  // Stack fields on phones so two inputs never squeeze side by side.
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
  },
}));
