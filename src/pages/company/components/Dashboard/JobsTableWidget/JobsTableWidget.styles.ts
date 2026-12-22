import { styled } from '@mui/material/styles';
import { Tabs } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';

export const TabBar = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: `0 ${rem(12)}`,
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

export const StatusTabs = styled(Tabs)({
  flex: 1,
  minWidth: 0,
  minHeight: rem(44),
  '& .MuiTab-root': { minHeight: rem(44), textTransform: 'none', fontWeight: 600, fontSize: rem(14) },
});

export const TabLabel = styled('span')({ display: 'flex', gap: rem(6) });

export const TabCount = styled('span')(({ theme }) => ({ color: theme.palette.text.disabled }));

export const TableArea = styled('div')({
  padding: rem(8),
  // The shared table sits inside the dashboard card, so it doesn't need its own frame
  '& .table-main-container': { boxShadow: 'none' },
});

export const JobTitle = styled('div')({ fontWeight: 700, fontSize: rem(14) });

export const JobMeta = styled('div')(({ theme }) => ({ color: theme.palette.text.secondary, fontSize: rem(13) }));

export const Unassigned = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(6),
  color: theme.palette.warning.dark,
  fontWeight: 600,
  '& svg': { fontSize: rem(16) },
}));

export const Status = styled('span')({ display: 'inline-flex', alignItems: 'center', gap: rem(8) });

export const StatusDot = styled('span', { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ $color }) => ({
  width: rem(7),
  height: rem(7),
  borderRadius: '50%',
  backgroundColor: $color,
}));

export const Money = styled('span')({ fontVariantNumeric: 'tabular-nums', fontWeight: 600 });
