import { styled } from '@mui/material/styles';
import {
  Box,
  Popover,
  Typography,
} from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';

// ─── Filter panel ────────────────────────────────────────────────────────────

export const FilterPopover = styled(Popover)(({ theme }) => ({
  '& .MuiPaper-root': {
    marginTop: rem(4),
    boxShadow: theme.shadows[4],
    borderRadius: rem(8),
  },
}));

export const PanelContainer = styled(Box)({
  width: rem(300),
});

export const PanelHeader = styled(Box)({
  padding: `${rem(16)} ${rem(20)} ${rem(12)}`,
});

export const PanelTitle = styled(Typography)({
  fontWeight: 600,
}) as typeof Typography;

export const PanelBody = styled(Box)({
  padding: `${rem(16)} ${rem(20)}`,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: rem(20),
});


export const FilterSection = styled(Box, {
  shouldForwardProp: (prop) => prop !== '$disabled',
})<{ $disabled: boolean }>(({ $disabled }) => ({
  display: 'flex',
  flexDirection: 'column' as const,
  gap: rem(16),
  opacity: $disabled ? 0.4 : 1,
  pointerEvents: $disabled ? 'none' : 'auto',
  transition: 'opacity 0.15s ease',
}));

export const PanelFooter = styled(Box)({
  padding: `${rem(12)} ${rem(20)}`,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: rem(8),
});


export const FilterRowWrapper = styled(Box)({});

export const FilterLabel = styled(Typography)({
  display: 'block',
  fontWeight: 500,
  letterSpacing: rem(0.32),
  textTransform: 'uppercase' as const,
  fontSize: rem(11),
  marginBottom: rem(6),
}) as typeof Typography;

// ─── JobsList header controls ─────────────────────────────────────────────────

// ─── Active filter chips row ──────────────────────────────────────────────────
