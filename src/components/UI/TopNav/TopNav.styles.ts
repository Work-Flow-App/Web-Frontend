import { styled, Box, IconButton } from '@mui/material';
import { rem } from '../Typography/utility';
import { floowColors } from '../../../theme/colors';

/**
 * Outer wrapper (follows HeaderNav pattern)
 */
export const TopNavOuterWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  padding: 0,
  gap: rem(10),
  width: '100%',
  boxSizing: 'border-box',
  background: theme.palette.colors?.grey_100 || theme.palette.background.default,
  flexShrink: 0,
  flexGrow: 0,

  [theme.breakpoints.down('xl')]: {
    padding: 0,
  },

  [theme.breakpoints.down('md')]: {
    padding: 0,
  },

  [theme.breakpoints.down('sm')]: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
}));

/**
 * Main top navigation inner container
 */
export const TopNavWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'flex-end',
  alignItems: 'center',
  padding: `${rem(10)} ${rem(20)}`,
  gap: rem(12),
  width: '100%',
  height: rem(60),
  // Light bar in both modes (was a solid dark bar in light mode)
  background: theme.palette.background.paper,
  borderRadius: 0,
  borderBottom: `${rem(1)} solid ${theme.palette.divider}`,
  boxSizing: 'border-box',
  flexShrink: 0,
  flexGrow: 0,

  [theme.breakpoints.down('xl')]: {
    padding: `${rem(10)} ${rem(16)}`,
    gap: rem(10),
    height: rem(48),
  },

  [theme.breakpoints.down('lg')]: {
    padding: `${rem(8)} ${rem(12)}`,
    gap: rem(8),
    height: rem(48),
  },

  [theme.breakpoints.down('md')]: {
    gap: rem(8),
    padding: `${rem(8)} ${rem(10)}`,
    height: rem(52),
  },

  [theme.breakpoints.down('sm')]: {
    padding: `${rem(6)} ${rem(8)}`,
    height: rem(48),
    gap: rem(6),
  },
}));

/**
 * Left content section (mobile sidebar toggle)
 */
export const LeftSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: rem(12),
  flexShrink: 0,
  marginRight: 'auto',

  [theme.breakpoints.down('sm')]: {
    marginRight: 'auto',
  },
}));

/**
 * Center content section (mobile logo and text)
 */
export const CenterSection = styled(Box)(({ theme }) => ({
  display: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(8),
  flexShrink: 0,
  position: 'absolute',
  left: '50%',
  transform: 'translateX(-50%)',

  [theme.breakpoints.down('sm')]: {
    display: 'flex',
  },
}));

/**
 * Search content section wrapper
 */
export const SearchSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginLeft: rem(16),

  [theme.breakpoints.down('lg')]: {
    marginLeft: rem(12),
  },

  [theme.breakpoints.down('md')]: {
    marginLeft: rem(8),
  },
}));

/**
 * Right content section (notification, user profile, actions, etc.)
 */
export const RightSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: rem(12),
  flexShrink: 0,

  [theme.breakpoints.down('lg')]: {
    gap: rem(10),
  },

  [theme.breakpoints.down('md')]: {
    gap: rem(8),
  },

  [theme.breakpoints.down('sm')]: {
    gap: rem(6),
  },
}));

export const LogoWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& > div': {
    gap: 0,
  },
  '& img': {
    height: rem(28),
    width: 'auto',
    maxWidth: '150px',
    objectFit: 'contain',
    display: 'block',
  },
});

export const SidebarToggleButton = styled(IconButton)(({ theme }) => ({
  // Solid ink button with a modern two-line menu icon: easy to spot on phones
  color: '#fff',
  width: rem(40),
  height: rem(40),
  marginLeft: 0,
  borderRadius: rem(12),
  border: 'none',
  backgroundColor: '#171717',
  boxShadow: '0 4px 10px -4px rgba(23, 23, 23, 0.45)',
  transition: 'background-color 0.2s ease, color 0.2s ease, transform 0.12s ease',
  '& svg': {
    width: 22,
    height: 22,
  },
  '& .line-short': {
    transition: 'all 0.25s cubic-bezier(0.3, 1.4, 0.5, 1)',
  },
  '&:hover, &:focus-visible': {
    backgroundColor: '#77E20D',
    color: floowColors.brand.ink,
    '& .line-short': { x2: 20 },
  },
  '&:active': { transform: 'scale(0.92)' },
  '@media (prefers-reduced-motion: reduce)': {
    '&, & .line-short': { transition: 'none' },
  },
    // On desktop the collapse handle on the sidebar edge replaces this button.
  // It stays on phones, where it opens the slide-in menu.
  [theme.breakpoints.up('sm')]: {
    display: 'none',
  },
}));
