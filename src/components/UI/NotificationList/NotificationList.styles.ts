import { styled, Box, Avatar } from '@mui/material';
import { floowColors } from '../../../theme/colors';
import { rem } from '../Typography/utility';

type Variant = 'dropdown' | 'page';
const shouldForwardVariant = (prop: string) => prop !== 'variant';

// Main notification list container — compact popover in the bell dropdown,
// full-width card on the standalone Notifications page.
export const NotificationListContainer = styled(Box, { shouldForwardProp: shouldForwardVariant })<{
  variant?: Variant;
}>(({ theme, variant = 'dropdown' }) => ({
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  background: theme.palette.background.paper,
  borderRadius: rem(12),
  overflow: 'hidden',

  ...(variant === 'dropdown'
    ? {
        width: rem(384),
        maxWidth: '92vw',
        maxHeight: rem(480),
        border: `1px solid ${theme.palette.colors.grey_200}`,
        boxShadow: '0px 12px 32px rgba(0, 0, 0, 0.12)',
      }
    : {
        width: '100%',
        border: `1px solid ${theme.palette.colors.grey_200}`,
        boxShadow: 'none',
      }),

  [theme.breakpoints.down('sm')]: {
    width: variant === 'dropdown' ? '100%' : '100%',
    maxWidth: variant === 'dropdown' ? rem(384) : '100%',
  },
}));

// Header section
export const NotificationHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: `${rem(14)} ${rem(16)}`,
  width: '100%',
  flexShrink: 0,
  borderBottom: `1px solid ${theme.palette.colors.grey_100}`,
}));

export const NotificationTitleGroup = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
}));

export const NotificationTitle = styled(Box)(({ theme }) => ({
  fontSize: rem(16),
  fontWeight: 700,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.text.primary,
  lineHeight: 1.4,
}));

export const UnreadCountBadge = styled(Box)(() => ({
  fontSize: rem(12),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: floowColors.white,
  background: floowColors.error.main,
  borderRadius: rem(10),
  padding: `${rem(1)} ${rem(7)}`,
  lineHeight: 1.6,
}));

export const MarkAllReadButton = styled('button')(({ theme }) => ({
  border: 'none',
  background: 'transparent',
  padding: 0,
  fontSize: rem(13),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: floowColors.blue.main,
  cursor: 'pointer',
  transition: 'opacity 0.2s ease',

  '&:hover': {
    opacity: 0.75,
    textDecoration: 'underline',
  },
  '&:disabled': {
    color: theme.palette.colors.grey_400,
    cursor: 'default',
    textDecoration: 'none',
  },
}));

// Group/category filter chip row
export const FilterBar = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: rem(8),
  padding: `${rem(10)} ${rem(16)}`,
  width: '100%',
  overflowX: 'auto',
  flexShrink: 0,
  borderBottom: `1px solid ${theme.palette.colors.grey_100}`,

  '&::-webkit-scrollbar': {
    height: rem(4),
  },
  '&::-webkit-scrollbar-thumb': {
    background: theme.palette.colors.grey_300,
    borderRadius: rem(2),
  },
}));

export const FilterChip = styled('button', { shouldForwardProp: (prop) => prop !== 'active' })<{
  active?: boolean;
}>(({ theme, active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(6),
  whiteSpace: 'nowrap',
  flexShrink: 0,
  border: `1px solid ${active ? floowColors.black : theme.palette.colors.grey_200}`,
  background: active ? theme.palette.text.primary : theme.palette.background.paper,
  color: active ? theme.palette.background.paper : theme.palette.colors.grey_700,
  borderRadius: rem(20),
  padding: `${rem(6)} ${rem(12)}`,
  '@media (pointer: coarse)': { minHeight: rem(42), padding: `0 ${rem(16)}` },
  fontSize: rem(13),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  cursor: 'pointer',
  transition: 'all 0.15s ease',

  '&:hover': {
    borderColor: floowColors.black,
  },
}));

export const FilterChipCount = styled('span', { shouldForwardProp: (prop) => prop !== 'active' })<{
  active?: boolean;
}>(({ theme, active }) => ({
  fontSize: rem(11),
  fontWeight: 700,
  color: active ? theme.palette.background.paper : theme.palette.colors.grey_500,
}));

// Notification items container
export const NotificationItems = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  width: '100%',
  flex: 1,
  overflowY: 'auto',

  '&::-webkit-scrollbar': {
    width: rem(6),
  },
  '&::-webkit-scrollbar-thumb': {
    background: theme.palette.colors.grey_300,
    borderRadius: rem(3),
  },
  '&::-webkit-scrollbar-track': {
    background: theme.palette.colors.grey_50,
  },
}));

// Individual notification row
export const NotificationItemContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'unread' && prop !== 'accentColor',
})<{ unread?: boolean; accentColor?: string }>(({ theme, unread, accentColor }) => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: rem(12),
  width: '100%',
  padding: `${rem(12)} ${rem(16)}`,
  cursor: 'pointer',
  background: unread ? theme.palette.action.hover : 'transparent',
  borderLeft: `3px solid ${accentColor ?? 'transparent'}`,
  transition: 'background 0.15s ease',

  '&:hover': {
    background: unread ? theme.palette.action.hover : theme.palette.colors.grey_50,
  },
  '&:hover .notification-mark-read': {
    opacity: 1,
    pointerEvents: 'auto',
  },
  '&:focus-visible': {
    outline: `2px solid ${floowColors.blue.main}`,
    outlineOffset: rem(-2),
  },
}));

export const NotificationIconCircle = styled(Box, { shouldForwardProp: (prop) => prop !== 'color' && prop !== 'bg' })<{
  color?: string;
  bg?: string;
}>(({ theme, color, bg }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: rem(40),
  height: rem(40),
  flexShrink: 0,
  borderRadius: '50%',
  background: bg ?? theme.palette.colors.grey_100,
  color: color ?? theme.palette.colors.grey_500,

  '& svg': {
    fontSize: rem(20),
  },
}));

export const NotificationAvatar = styled(Avatar)(() => ({
  width: rem(40),
  height: rem(40),
  fontSize: rem(14),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  flexShrink: 0,
}));

// Text content
export const NotificationTextContent = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(2),
  flex: 1,
  minWidth: 0,
}));

export const NotificationTopRow = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: rem(8),
  width: '100%',
}));

export const NotificationMainText = styled(Box, { shouldForwardProp: (prop) => prop !== 'unread' })<{
  unread?: boolean;
}>(({ theme, unread }) => ({
  fontSize: rem(14),
  fontWeight: unread ? 700 : 500,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.text.primary,
  lineHeight: 1.4,
  wordBreak: 'break-word',
}));

export const NotificationSubText = styled(Box)(({ theme }) => ({
  fontSize: rem(13),
  fontWeight: 400,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_600,
  lineHeight: 1.4,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}));

export const NotificationMetaRow = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(6),
  marginTop: rem(4),
  minHeight: rem(18),
}));

export const CategoryLabel = styled('span', { shouldForwardProp: (prop) => prop !== 'color' })<{ color?: string }>(
  ({ theme, color }) => ({
    fontSize: rem(12),
    fontWeight: 600,
    fontFamily: 'Inter, sans-serif',
    color: color ?? theme.palette.colors.grey_500,
  })
);

export const MetaDot = styled('span')(({ theme }) => ({
  width: rem(3),
  height: rem(3),
  borderRadius: '50%',
  background: theme.palette.colors.grey_400,
  flexShrink: 0,
}));

export const MetaTime = styled('span')(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: 400,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_500,
  whiteSpace: 'nowrap',
}));

export const UrgentTag = styled('span')(() => ({
  fontSize: rem(11),
  fontWeight: 700,
  fontFamily: 'Inter, sans-serif',
  color: floowColors.error.main,
  background: floowColors.error.light,
  borderRadius: rem(4),
  padding: `0 ${rem(6)}`,
  textTransform: 'uppercase',
  letterSpacing: '0.02em',
}));

export const HighPriorityTag = styled(UrgentTag)(() => ({
  color: floowColors.warning.main,
  background: floowColors.warning.light,
}));

export const UnreadDot = styled(Box)(() => ({
  width: rem(9),
  height: rem(9),
  borderRadius: '50%',
  background: floowColors.blue.main,
  flexShrink: 0,
  marginTop: rem(4),
}));

export const MarkReadButton = styled('button')(() => ({
  border: 'none',
  background: 'transparent',
  padding: 0,
  '@media (pointer: coarse)': { padding: `${rem(12)} 0` },
  marginLeft: 'auto',
  fontSize: rem(12),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: floowColors.blue.main,
  cursor: 'pointer',
  opacity: 0,
  pointerEvents: 'none',
  transition: 'opacity 0.15s ease',
  whiteSpace: 'nowrap',

  '&:focus-visible': {
    opacity: 1,
    pointerEvents: 'auto',
    outline: `2px solid ${floowColors.blue.main}`,
  },
  // A finger can't hover, so it's always there, and big enough to press
  '@media (hover: none)': { opacity: 1, pointerEvents: 'auto', minHeight: rem(44), margin: `${rem(-12)} 0 ${rem(-12)} auto`, padding: `0 ${rem(8)}`, fontSize: rem(14) },
}));

// Divider between notifications
export const NotificationDivider = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '1px',
  background: theme.palette.colors.grey_100,
}));

// Empty state
export const EmptyState = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(8),
  width: '100%',
  padding: `${rem(48)} ${rem(24)}`,
  color: theme.palette.colors.grey_400,

  '& svg': {
    fontSize: rem(36),
    color: theme.palette.colors.grey_300,
  },
}));

export const EmptyStateTitle = styled(Box)(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_600,
}));

export const EmptyStateSubtitle = styled(Box)(({ theme }) => ({
  fontSize: rem(13),
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_400,
  textAlign: 'center',
}));

// Skeleton row (loading)
export const SkeletonRow = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: rem(12),
  width: '100%',
  padding: `${rem(12)} ${rem(16)}`,
}));

// Footer — e.g. "View all notifications" link in the dropdown
export const NotificationFooter = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  padding: rem(12),
  borderTop: `1px solid ${theme.palette.colors.grey_100}`,
  flexShrink: 0,
}));
