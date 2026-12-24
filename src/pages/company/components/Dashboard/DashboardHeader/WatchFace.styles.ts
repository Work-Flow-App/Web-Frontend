import { keyframes } from '@mui/material';
import { styled } from '@mui/material/styles';
import { rem } from '../../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../../theme/colors';

const { ink, lime } = floowColors.brand;

const turn = keyframes`
  to { transform: rotate(360deg); }
`;

export const Face = styled('svg')({
  width: rem(64),
  height: rem(64),
  flexShrink: 0,
  // Two soft shadows, like a watch lying on the page
  filter: 'drop-shadow(0 1px 1px rgba(12, 14, 11, 0.3)) drop-shadow(0 6px 10px rgba(12, 14, 11, 0.22))',
});

export const Bezel = styled('circle')({ fill: ink, stroke: 'rgba(255, 255, 255, 0.28)', strokeWidth: 1.5 });

/** A faint light from the top left, so the dial looks like glass and not a flat disc */
export const Shine = styled('ellipse')({ fill: floowColors.white, opacity: 0.07 });

export const Tick = styled('line', { shouldForwardProp: (p) => p !== '$main' })<{ $main: boolean }>(({ $main }) => ({
  stroke: $main ? floowColors.white : 'rgba(255, 255, 255, 0.45)',
  strokeWidth: $main ? 3 : 1.5,
  strokeLinecap: 'round',
}));

export const Hand = styled('line', { shouldForwardProp: (p) => p !== '$width' })<{ $width: number }>(({ $width }) => ({
  stroke: floowColors.white,
  strokeWidth: $width,
  strokeLinecap: 'round',
}));

/** Swept by CSS rather than a timer, so it costs nothing while the page is busy */
export const SecondHand = styled('g', { shouldForwardProp: (p) => p !== '$offset' })<{ $offset: number }>(({ $offset }) => ({
  transformOrigin: '50px 50px',
  animation: `${turn} 60s linear infinite`,
  animationDelay: `-${$offset}s`,
  stroke: lime,
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  '@media (prefers-reduced-motion: reduce)': { display: 'none' },
}));

export const Pin = styled('circle')({ fill: lime, stroke: ink, strokeWidth: 1.5 });
