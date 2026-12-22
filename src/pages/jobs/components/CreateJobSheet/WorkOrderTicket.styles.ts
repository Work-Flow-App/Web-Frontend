import { styled, alpha, keyframes } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

const MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

const ticketIn = keyframes`
  from { opacity: 0; transform: rotate(-2deg) translateY(18px); }
  to { opacity: 1; transform: rotate(-2deg); }
`;

const valueIn = keyframes`
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
`;

const mono = (size: number) => ({ fontFamily: MONO, fontSize: rem(size) });

// ── Progress bar ──
export const Track = styled('div', { shouldForwardProp: (p) => p !== '$height' })<{ $height: number }>(({ theme, $height }) => ({
  flex: 1,
  height: rem($height),
  borderRadius: 999,
  backgroundColor: alpha(theme.palette.text.primary, 0.08),
  overflow: 'hidden',
}));

export const Fill = styled('div', { shouldForwardProp: (p) => p !== '$pct' })<{ $pct: number }>(({ $pct }) => ({
  height: '100%',
  width: `${$pct}%`,
  backgroundColor: floowColors.brand.lime,
  borderRadius: 999,
  transition: 'width 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
}));

export const Percent = styled('span')(({ theme }) => ({ ...mono(12), color: theme.palette.text.secondary }));

// ── Review rows ──
export const Row = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  gap: rem(16),
  padding: `${rem(11)} 0`,
  borderBottom: `1px dashed ${theme.palette.divider}`,
}));

export const RowKey = styled('span')(({ theme }) => ({
  ...mono(11),
  letterSpacing: rem(0.8),
  color: theme.palette.text.secondary,
  paddingTop: rem(2),
}));

export const RowValue = styled('span', { shouldForwardProp: (p) => p !== '$filled' })<{ $filled: boolean }>(({ theme, $filled }) => ({
  fontSize: rem(14),
  fontWeight: 500,
  textAlign: 'right',
  color: $filled ? theme.palette.text.primary : theme.palette.text.disabled,
  animation: `${valueIn} 0.3s ease both`,
  wordBreak: 'break-word',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}));

// ── Stamp (DRAFT / READY / EDITING) ──
export const Stamp = styled('span', { shouldForwardProp: (p) => p !== '$color' && p !== '$small' })<{ $color: string; $small?: boolean }>(
  ({ $color, $small }) => ({
    ...mono($small ? 10 : 11),
    fontWeight: 600,
    color: $color,
    border: `2px solid ${$color}`,
    borderRadius: rem($small ? 5 : 6),
    padding: $small ? `0 ${rem(6)}` : `${rem(2)} ${rem(8)}`,
    transform: $small ? 'none' : 'rotate(4deg)',
  })
);

// ── Big ticket (wide screens) ──
export const Ticket = styled('div')(({ theme }) => ({
  width: rem(400),
  maxWidth: '100%',
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.background.paper : '#FFFDF7',
  borderRadius: rem(18),
  boxShadow: `0 ${rem(30)} ${rem(80)} rgba(21,23,26,0.18)`,
  overflow: 'hidden',
  transform: 'rotate(-2deg)',
  animation: `${ticketIn} 0.6s cubic-bezier(0.16, 1, 0.3, 1) both`,
  userSelect: 'none',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
}));

export const TicketTop = styled('div')({
  padding: `${rem(26)} ${rem(28)} ${rem(20)}`,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(10),
});

export const TicketHeadRow = styled('div')({ display: 'flex', justifyContent: 'space-between', alignItems: 'center' });

export const Label = styled('span')(({ theme }) => ({ ...mono(12), letterSpacing: rem(1), color: theme.palette.text.secondary }));

export const BigTitle = styled('span')({ fontSize: rem(44), fontWeight: 700, letterSpacing: rem(-1), lineHeight: 1 });

export const Subtitle = styled('span')(({ theme }) => ({ fontSize: rem(14), color: theme.palette.text.secondary }));

export const Perforation = styled('div')(({ theme }) => {
  const hole = theme.palette.mode === 'dark' ? theme.palette.background.default : '#EEEDE7';
  return {
    height: rem(14),
    backgroundImage: `radial-gradient(circle at ${rem(7)} ${rem(7)}, ${hole} ${rem(5)}, transparent ${rem(5.5)})`,
    backgroundSize: `${rem(18)} ${rem(14)}`,
    backgroundRepeat: 'repeat-x',
  };
});

export const TicketBottom = styled('div')({ padding: `${rem(16)} ${rem(28)} ${rem(26)}` });

export const ProgressRow = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(10), marginTop: rem(18) });

// ── Slim bar (below lg) ──
export const Bar = styled('div')(({ theme }) => ({
  borderRadius: rem(14),
  border: `1px dashed ${theme.palette.divider}`,
  userSelect: 'none',
}));

export const BarButton = styled(ButtonBase)({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: `${rem(10)} ${rem(14)}`,
  borderRadius: rem(14),
  textAlign: 'left',
});

export const BarLabel = styled('span')(({ theme }) => ({ ...mono(11), letterSpacing: rem(1), color: theme.palette.text.secondary }));

export const Chevron = styled('span', { shouldForwardProp: (p) => p !== '$open' })<{ $open: boolean }>(({ theme, $open }) => ({
  display: 'inline-flex',
  color: theme.palette.text.secondary,
  transition: 'transform 0.25s',
  transform: $open ? 'rotate(180deg)' : 'none',
}));

export const BarDetails = styled('div')({ padding: `0 ${rem(14)} ${rem(8)}` });
