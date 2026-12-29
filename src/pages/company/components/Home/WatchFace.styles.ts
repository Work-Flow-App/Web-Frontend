import { keyframes } from '@mui/material';
import { styled } from '@mui/material/styles';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

const { ink, lime } = floowColors.brand;

const turn = keyframes`
  to { transform: rotate(360deg); }
`;

export const Face = styled('svg')({
  width: rem(64),
  height: rem(64),
  flexShrink: 0,
  filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.45))',
});

export const Bezel = styled('circle')({ fill: '#F7F9F5', stroke: '#8D979D', strokeWidth: 2 });

/** A faint light from the top left, so the dial looks like glass and not a flat disc */
export const Shine = styled('ellipse')({ fill: floowColors.white, opacity: 0.9 });

export const Tick = styled('line', { shouldForwardProp: (p) => p !== '$main' })<{ $main: boolean }>(({ $main }) => ({
  stroke: $main ? ink : '#9AA39F',
  strokeWidth: $main ? 3 : 1.5,
  strokeLinecap: 'round',
}));

export const Hand = styled('line', { shouldForwardProp: (p) => p !== '$width' })<{ $width: number }>(({ $width }) => ({
  stroke: ink,
  strokeWidth: $width,
  strokeLinecap: 'round',
}));

/** Swept by CSS rather than a timer, so it costs nothing while the page is busy */
export const SecondHand = styled('g', { shouldForwardProp: (p) => p !== '$offset' })<{ $offset: number }>(({ $offset }) => ({
  transformOrigin: '50px 50px',
  animation: `${turn} 60s linear infinite`,
  animationDelay: `-${$offset}s`,
  stroke: '#5C9110',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  '@media (prefers-reduced-motion: reduce)': { display: 'none' },
}));

export const Pin = styled('circle')({ fill: lime, stroke: ink, strokeWidth: 1.5 });
