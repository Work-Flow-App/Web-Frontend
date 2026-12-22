import { styled, alpha } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

export const Nav = styled('nav', { shouldForwardProp: (p) => p !== '$count' && p !== '$compact' })<{
  $count: number;
  $compact?: boolean;
}>(({ $count, $compact }) => ({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: `repeat(${$count}, minmax(0, 1fr))`,
  paddingBottom: $compact ? rem(8) : rem(16),
  userSelect: 'none',
}));

const line = { position: 'absolute', top: rem(15), height: rem(3), borderRadius: 999 } as const;

export const Track = styled('div', { shouldForwardProp: (p) => p !== '$inset' })<{ $inset: string }>(({ theme, $inset }) => ({
  ...line,
  left: $inset,
  right: $inset,
  backgroundColor: alpha(theme.palette.text.primary, 0.08),
}));

export const Fill = styled('div', { shouldForwardProp: (p) => p !== '$inset' && p !== '$pct' })<{ $inset: string; $pct: number }>(
  ({ $inset, $pct }) => ({
    ...line,
    left: $inset,
    width: `${$pct}%`,
    backgroundColor: floowColors.brand.lime,
    transition: 'width 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
  })
);

export const Step = styled(ButtonBase)({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: rem(8),
  borderRadius: rem(24),
  minHeight: rem(44),
});

type StepState = 'done' | 'active' | 'todo';

export const Dot = styled('span', { shouldForwardProp: (p) => p !== '$state' })<{ $state: StepState }>(({ theme, $state }) => ({
  width: rem(32),
  height: rem(32),
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: rem(13),
  fontWeight: 600,
  backgroundColor:
    $state === 'done'
      ? floowColors.brand.lime
      : $state === 'active'
        ? theme.palette.text.primary
        : alpha(theme.palette.text.primary, 0.06),
  color:
    $state === 'done'
      ? floowColors.brand.ink
      : $state === 'active'
        ? theme.palette.background.paper
        : theme.palette.text.secondary,
  boxShadow: $state === 'active' ? `0 0 0 ${rem(6)} ${alpha(theme.palette.text.primary, 0.08)}` : 'none',
  transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
  '& svg': { fontSize: rem(18) },
}));

export const Label = styled('span', { shouldForwardProp: (p) => p !== '$state' })<{ $state: StepState }>(({ theme, $state }) => ({
  fontSize: rem(13),
  fontWeight: $state === 'active' ? 600 : 500,
  color: $state === 'todo' ? theme.palette.text.secondary : theme.palette.text.primary,
  textAlign: 'center',
  padding: `0 ${rem(4)}`,
}));
