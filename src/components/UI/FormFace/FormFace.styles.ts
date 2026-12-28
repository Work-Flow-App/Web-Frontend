import { alpha, styled } from '@mui/material';
import { Bold, rem } from '../Typography/utility';
import { floowColors } from '../../../theme/colors';
import { muted } from '../../../theme/styleHelpers';

export const Face = styled('span', { shouldForwardProp: (p) => !String(p).startsWith('$') })<{ $bg?: string; $size?: number }>(({ theme, $bg, $size = 48 }) => ({
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  width: rem($size),
  height: rem($size),
  boxSizing: 'border-box',
  overflow: 'hidden',
  borderRadius: '50%',
  backgroundColor: $bg,
  border: $bg ? undefined : `2px dashed ${alpha(theme.palette.text.primary, 0.35)}`,
  color: $bg ? floowColors.white : muted(theme),
  fontSize: rem($size * 0.4),
  fontWeight: Bold._700,
  '& img': { width: '100%', height: '100%', objectFit: 'cover' },
}));
