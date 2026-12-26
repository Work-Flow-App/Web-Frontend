import { styled } from '@mui/material/styles';
import { Box, ButtonBase } from '@mui/material';
import { rem } from '../../../Typography/utility';

export const CardContainer = styled(Box)(({ theme }) => {
  const isDark = theme.palette.mode === 'dark';

  return {
    display: 'flex',
    flexDirection: 'column',
    gap: rem(10),
    minWidth: 0,
    padding: rem(16),
    border: `1px solid ${isDark ? theme.palette.colors.grey_200 : theme.palette.colors.grey_100}`,
    borderRadius: rem(16),
    background: isDark ? theme.palette.background.paper : theme.palette.colors.white,
    fontFamily: 'Inter, sans-serif',
    fontSize: rem(15),
    lineHeight: 1.45,
    color: theme.palette.colors.grey_800,
    transition: 'border-color 0.2s ease',
    '&:hover': { borderColor: isDark ? theme.palette.colors.grey_300 : theme.palette.colors.grey_200 },
    '&.highlighted-row': {
      background: isDark ? 'rgba(33, 150, 243, 0.08)' : 'rgba(33, 150, 243, 0.03)',
      borderColor: theme.palette.primary.main,
    },
  };
});

export const CardHeader = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(8), minHeight: rem(32) });

/** The box is small, the place to press is not */
export const Tick = styled(ButtonBase)({
  flexShrink: 0,
  width: rem(44),
  height: rem(44),
  margin: `${rem(-6)} ${rem(-4)} ${rem(-6)} ${rem(-12)}`,
  borderRadius: rem(12),
});

/** Names set by a column grow in here, see MemberName */
export const CardTitle = styled(Box)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  overflowWrap: 'anywhere',
  fontSize: rem(16),
  fontWeight: 700,
  color: theme.palette.colors.grey_900,
}));

export const CardStatus = styled(Box)({ flexShrink: 0 });

export const CardActions = styled(Box)({
  flexShrink: 0,
  margin: `${rem(-6)} ${rem(-10)} ${rem(-6)} 0`,
});

export const Lines = styled('dl')({ display: 'flex', flexDirection: 'column', gap: rem(8), margin: 0 });

export const Line = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: rem(12),
  '& > dt': { flex: `0 0 ${rem(96)}`, color: theme.palette.colors.grey_600 },
  '& > dd': { flex: 1, minWidth: 0, margin: 0, overflowWrap: 'anywhere' },
}));

export const ViewButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(44),
  marginTop: 'auto',
  borderRadius: rem(12),
  background: theme.palette.colors.grey_100,
  color: theme.palette.colors.grey_900,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: 600,
  '&:hover': { background: theme.palette.colors.grey_200 },
}));
