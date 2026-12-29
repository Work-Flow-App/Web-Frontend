import { styled, Box } from '@mui/material';
import type { FloowLogoVariant } from './FloowLogo.types';

interface ContainerProps {
  variant?: FloowLogoVariant;
}


export const Container = styled(Box)<ContainerProps>(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
}));

export const LogoIcon = styled('img')(() => ({
  height: '44px',
  width: 'auto',
  maxWidth: '100%',
  flexShrink: 0,
}));
