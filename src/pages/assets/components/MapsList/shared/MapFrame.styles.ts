import { Box, styled } from '@mui/material';

/** The rounded box every map sits in. On a phone the map sits above its card, clear of the app's bottom menu. */
export const Root = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: 'calc(100dvh - 200px)',
  minHeight: 520,
  borderRadius: 16,
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('md')]: {
    height: 'auto',
    minHeight: 0,
    overflow: 'visible',
    border: 'none',
    borderRadius: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(1.5),
  },
}));

export const MapArea = styled(Box, { shouldForwardProp: (p) => p !== '$phoneHeight' })<{ $phoneHeight?: string }>(({ theme, $phoneHeight = '62dvh' }) => ({
  position: 'absolute',
  inset: 0,
  [theme.breakpoints.down('md')]: {
    position: 'relative',
    inset: 'auto',
    height: $phoneHeight,
    minHeight: 360,
    borderRadius: 16,
    overflow: 'hidden',
    border: `1px solid ${theme.palette.divider}`,
  },
}));

export const Waiting = styled(Root)({ display: 'flex', alignItems: 'center', justifyContent: 'center' });
