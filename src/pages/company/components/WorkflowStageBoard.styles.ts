import { styled } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../components/UI/Typography/utility';

const ellipsis = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;

export const Message = styled('p', { shouldForwardProp: (p) => p !== '$error' })<{ $error?: boolean }>(({ theme, $error }) => ({
  margin: 0,
  padding: `${rem(24)} 0`,
  color: $error ? theme.palette.error.main : theme.palette.text.secondary,
}));

export const Summary = styled('div')({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  gap: rem(12),
  marginBottom: rem(10),
});

export const SummaryText = styled('p')({ margin: 0, fontWeight: 700, fontSize: rem(15) });

export const SummaryMuted = styled('span')(({ theme }) => ({ color: theme.palette.text.secondary, fontWeight: 500 }));

export const Late = styled('p')(({ theme }) => ({ margin: 0, color: theme.palette.error.main, fontWeight: 700, fontSize: rem(14) }));

export const Bar = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: rem(3),
  height: rem(8),
  borderRadius: rem(4),
  overflow: 'hidden',
  marginBottom: rem(16),
  backgroundColor: theme.palette.action.hover,
}));

export const BarPart = styled('div', { shouldForwardProp: (p) => p !== '$color' && p !== '$grow' })<{ $color: string; $grow: number }>(
  ({ $color, $grow }) => ({ flex: $grow, backgroundColor: $color })
);

export const Columns = styled('div')(({ theme }) => ({
  display: 'grid',
  gridAutoFlow: 'row',
  gap: rem(12),
  paddingBottom: rem(4),
  [theme.breakpoints.up('md')]: {
    gridAutoFlow: 'column',
    gridAutoColumns: `minmax(${rem(200)}, 1fr)`,
    overflowX: 'auto',
  },
}));

export const Column = styled('div', { shouldForwardProp: (p) => p !== '$empty' })<{ $empty: boolean }>(({ theme, $empty }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: rem(14),
  padding: rem(12),
  backgroundColor: $empty ? theme.palette.action.hover : theme.palette.background.paper,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
  minWidth: 0,
}));

export const ColumnHead = styled(ButtonBase)({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  justifyContent: 'space-between',
  borderRadius: rem(8),
  padding: rem(4),
  textAlign: 'left',
});

export const ColumnName = styled('span')({ display: 'flex', alignItems: 'center', gap: rem(8), minWidth: 0 });

export const Dot = styled('span', { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ $color }) => ({
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: $color,
  flexShrink: 0,
}));

export const StageName = styled('span')({
  ...ellipsis,
  fontWeight: 700,
  fontSize: rem(14),
  '&::first-letter': { textTransform: 'uppercase' },
});

export const Count = styled('span', { shouldForwardProp: (p) => p !== '$empty' })<{ $empty: boolean }>(({ theme, $empty }) => ({
  fontWeight: 800,
  fontSize: rem(18),
  color: $empty ? theme.palette.text.disabled : theme.palette.text.primary,
}));

export const NoJobs = styled('p')(({ theme }) => ({
  margin: 0,
  color: theme.palette.text.secondary,
  fontSize: rem(13),
  padding: `0 ${rem(4)}`,
}));

export const JobCard = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$late' })<{ $late?: boolean }>(({ theme, $late }) => ({
  display: 'block',
  textAlign: 'left',
  width: '100%',
  border: `1px solid ${$late ? theme.palette.error.light : theme.palette.divider}`,
  borderRadius: rem(10),
  padding: `${rem(8)} ${rem(10)}`,
  transition: 'background-color 0.15s, transform 0.15s',
  '&:hover': { backgroundColor: theme.palette.action.hover, transform: `translateY(${rem(-1)})` },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
}));

export const JobTitle = styled('span')({ ...ellipsis, display: 'block', fontWeight: 700, fontSize: rem(13.5) });

export const JobMeta = styled('span', { shouldForwardProp: (p) => p !== '$late' })<{ $late?: boolean }>(({ theme, $late }) => ({
  ...ellipsis,
  display: 'block',
  fontSize: rem(12.5),
  color: $late ? theme.palette.error.main : theme.palette.text.secondary,
}));

export const More = styled(ButtonBase)(({ theme }) => ({
  justifyContent: 'flex-start',
  gap: rem(4),
  color: theme.palette.text.secondary,
  fontWeight: 700,
  fontSize: rem(13),
  padding: rem(4),
  borderRadius: rem(8),
  '& svg': { fontSize: rem(16) },
}));
