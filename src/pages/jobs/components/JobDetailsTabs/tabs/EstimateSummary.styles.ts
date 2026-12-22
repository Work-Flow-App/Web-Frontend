import { styled, alpha } from '@mui/material/styles';
import { rem } from '../../../../../components/UI/Typography/utility';

export const Card = styled('div')(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: rem(16),
  padding: rem(16),
  backgroundColor: theme.palette.background.paper,
  [theme.breakpoints.up('sm')]: { padding: `${rem(16)} ${rem(20)}` },
}));

export const Top = styled('div')({ display: 'flex', alignItems: 'flex-end', gap: rem(16), flexWrap: 'wrap' });

export const Label = styled('div')(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
}));

export const Total = styled('div')(({ theme }) => ({
  fontSize: rem(26),
  fontWeight: 800,
  letterSpacing: '-0.02em',
  lineHeight: 1.1,
  [theme.breakpoints.up('sm')]: { fontSize: rem(30) },
}));

export const Hint = styled('div')(({ theme }) => ({
  fontSize: rem(12),
  color: theme.palette.text.secondary,
  maxWidth: rem(260),
  [theme.breakpoints.up('sm')]: { marginLeft: 'auto', textAlign: 'right' },
}));

export const Bar = styled('div')(({ theme }) => ({
  display: 'flex',
  height: rem(10),
  borderRadius: 99,
  overflow: 'hidden',
  margin: `${rem(14)} 0`,
  backgroundColor: alpha(theme.palette.text.primary, 0.08),
}));

export const BarPart = styled('div', { shouldForwardProp: (p) => p !== '$color' && p !== '$pct' })<{
  $color: string;
  $pct: number;
}>(({ $color, $pct }) => ({ width: `${$pct}%`, backgroundColor: $color }));

export const Parts = styled('div')({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: rem(10) });

export const Part = styled('div')({ minWidth: 0 });

export const PartLabel = styled(Label)({ display: 'flex', alignItems: 'center', gap: rem(6) });

export const Dot = styled('span', { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ $color }) => ({
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: $color,
  flexShrink: 0,
}));

export const PartValue = styled('div')(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: 800,
  [theme.breakpoints.up('sm')]: { fontSize: rem(16) },
}));
