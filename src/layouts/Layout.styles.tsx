import { styled } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/material/styles';
import { Box, Avatar, Typography, ButtonBase } from '@mui/material';
import { rem } from '../components/UI/Typography/utility';
import { floowColors } from '../theme/colors';

/**
 * Main page wrapper with sidebar and right section
 */
export const PageWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  minHeight: '100vh',
  width: '100%',

  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
  },
}));

export const PageRightSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  height: '100vh',
  overflow: 'hidden',

  // On a phone the whole page scrolls, so nothing here may clip the sticky page header
  [theme.breakpoints.down('sm')]: {
    height: 'auto',
    overflow: 'visible',
    paddingTop: rem(48),
  },
}));

/**
 * Main content area that scrolls independently
 */
export const MainContent = styled(Box)(({ theme }) => ({
  flex: 1,
  overflow: 'auto',
  background: theme.palette.colors.grey_50,

  [theme.breakpoints.down('sm')]: {
    overflow: 'visible',
    paddingBottom: rem(80),
  },
}));

/**
 * Right actions container for TopNav
 */
export const RightActionsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),

  [theme.breakpoints.down('md')]: {
    gap: rem(10),
  },

  [theme.breakpoints.down('sm')]: {
    gap: rem(8),
  },
}));

/**
 * Action button styling
 */
export const ActionButton = styled(Box)(({ theme }) => ({
  cursor: 'pointer',
  color: theme.palette.text.secondary,
  fontSize: rem(20),
  display: 'flex',
  alignItems: 'center',
  transition: 'color 0.2s ease',

  '&:hover': {
    color: theme.palette.text.primary,
  },

  [theme.breakpoints.down('sm')]: {
    fontSize: rem(18),
  },
}));

/**
 * Divider between action buttons
 */
export const ActionDivider = styled(Box)(({ theme }) => ({
  width: rem(1),
  height: rem(24),
  backgroundColor: theme.palette.mode === 'dark'
    ? theme.palette.text.disabled
    : theme.palette.divider,
}));

/**
 * User avatar styling
 */
export const UserAvatar = styled(Avatar)(({ theme }) => ({
  width: rem(32),
  height: rem(32),
  background: theme.palette.mode === 'dark' ? theme.palette.colors.white : '#101A32',
  cursor: 'pointer',
  fontSize: rem(12),
  color: theme.palette.mode === 'dark' ? theme.palette.colors.black : '#FFFFFF',
  fontWeight: theme.typography.fontWeightBold,
  transition: 'opacity 0.2s ease',

  '&:hover': {
    opacity: 0.8,
  },

  [theme.breakpoints.down('sm')]: {
    width: rem(28),
    height: rem(28),
    fontSize: rem(11),
  },
}));

/**
 * Menu styled wrapper
 */
// eslint-disable-next-line react-refresh/only-export-components
export const menuSx: SxProps<Theme> = {
  mt: 1.5,
  '& .MuiPaper-root': {
    minWidth: rem(180),
    boxShadow: (theme: Theme) => theme.palette.boxShadow.dropDownListShadow,
  },
};

/**
 * Yellow trial badge shown in TopNav right section
 */
export const TrialBadge = styled(Box)(({ theme }) => {
  const dark = theme.palette.mode === 'dark';
  return {
    display: 'flex',
    alignItems: 'center',
    gap: rem(8),
    padding: `${rem(3)} ${rem(4)} ${rem(3)} ${rem(10)}`,
    borderRadius: rem(20),
    border: `1px solid ${dark ? 'rgba(251, 191, 36, 0.4)' : 'rgba(180, 83, 9, 0.28)'}`,
    backgroundColor: dark ? 'rgba(251, 191, 36, 0.1)' : 'rgba(245, 158, 11, 0.1)',

    [theme.breakpoints.down('sm')]: {
      display: 'none',
    },
  };
});

export const TrialBadgeIcon = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.mode === 'dark' ? '#FBBF24' : '#B45309',
  flexShrink: 0,
  '& svg': { fontSize: rem(16) },
}));

export const TrialUpgradeButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: `${rem(4)} ${rem(12)}`,
  borderRadius: rem(16),
  backgroundColor: theme.palette.mode === 'dark' ? '#FBBF24' : floowColors.brand.ink,
  color: theme.palette.mode === 'dark' ? floowColors.brand.ink : '#FFFFFF',
  fontFamily: 'inherit',
  fontSize: rem(12),
  fontWeight: 700,
  whiteSpace: 'nowrap',
  transition: 'transform 0.15s ease',
  '&:hover': {
    transform: 'translateY(-1px)',
  },
  '&:focus-visible': { outline: `2px solid ${theme.palette.mode === 'dark' ? '#FBBF24' : floowColors.brand.ink}`, outlineOffset: 2 },
}));

export const TrialBadgeText = styled(Typography)(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: 700,
  color: theme.palette.mode === 'dark' ? '#FBBF24' : '#B45309',
  whiteSpace: 'nowrap',
}));

/**
 * Search container wrapper
 */
// eslint-disable-next-line react-refresh/only-export-components
export const searchContainerSx: SxProps<Theme> = {
  display: { xs: 'none', md: 'flex' },
};

/**
 * Search input styles
 */
// eslint-disable-next-line react-refresh/only-export-components
export const searchStyles = {
  input: {
    height: rem(36),
    padding: `${rem(8)} ${rem(12)}`,
  },
};
