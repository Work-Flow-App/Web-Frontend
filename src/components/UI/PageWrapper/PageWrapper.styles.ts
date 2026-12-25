import { styled, Box } from '@mui/material';
import { rem } from '../Typography/utility';

interface PageContainerProps {
  maxWidth?: string | number;
}

export const PageContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'maxWidth',
})<PageContainerProps>(({ theme, maxWidth }) => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  // Past this a row gets too long for the eye to follow
  maxWidth: maxWidth || rem(1680),
  margin: '0 auto',
  padding: theme.spacing(1),

  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(0.75),
  },

  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(0.5),
  },
}));

export const PageHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  padding: theme.spacing(2.5),
  gap: theme.spacing(1.5),
  background: theme.palette.colors?.white || theme.palette.background.paper,
  borderRadius: '8px 8px 0px 0px',
  width: '100%',
  boxSizing: 'border-box',

  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(2),
    gap: theme.spacing(1),
  },

  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(1.5),
    gap: theme.spacing(1),
    // Starts below any plan banner, then stays under the top bar as the page scrolls
    position: 'sticky',
    top: rem(48),
    width: `calc(100% + ${theme.spacing(1)})`,
    margin: theme.spacing(-0.5, -0.5, 0),
    zIndex: 900,
    borderRadius: 0,
    borderBottom: `1px solid ${theme.palette.colors?.grey_100 || theme.palette.divider}`,
  },
}));

export const HeaderContent = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: rem(12),
  width: '100%',
});

export const HeaderLeft = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  flex: `1 1 ${rem(260)}`,
  minWidth: 0,

  [theme.breakpoints.down('sm')]: { flex: '1 1 auto' },
}));

export const HeaderRight = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  maxWidth: '100%',

  // On a phone the buttons sit beside the title, and the search box gets a line of its own
  [theme.breakpoints.down('sm')]: { display: 'contents' },
}));

export const Actions = styled(Box, { shouldForwardProp: (prop) => prop !== '$several' })<{ $several: boolean }>(({ theme, $several }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1.5),

  // Two or more share a line of their own on a phone
  [theme.breakpoints.down('sm')]: $several ? { flex: '1 1 100%', '& > *': { flex: 1 } } : {},
}));

export const Title = styled('h1')(({ theme }) => ({
  margin: `${rem(-2)} 0`,
  fontFamily: 'Inter',
  fontStyle: 'normal',
  fontWeight: 700,
  fontSize: rem(24),
  lineHeight: rem(33),
  letterSpacing: '0.005em',
  color: theme.palette.colors?.grey_900 || theme.palette.text.primary,
  maxWidth: '100%',

  [theme.breakpoints.down('md')]: {
    fontSize: rem(20),
    lineHeight: rem(28),
  },

  [theme.breakpoints.down('sm')]: {
    fontSize: rem(22),
    lineHeight: rem(28),
  },
}));

export const Description = styled('p')(({ theme }) => ({
  margin: 0,
  fontFamily: 'Inter',
  fontStyle: 'normal',
  fontWeight: 500,
  fontSize: rem(16),
  lineHeight: rem(24),
  letterSpacing: '0.005em',
  color: theme.palette.colors?.grey_500 || theme.palette.text.secondary,
  maxWidth: '100%',

  [theme.breakpoints.down('md')]: {
    fontSize: rem(14),
    lineHeight: rem(20),
  },

  [theme.breakpoints.down('sm')]: {
    display: 'none',
  },
}));

export const FilterButton = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: rem(48),
  height: rem(48),
  borderRadius: rem(6),
  border: `1px solid ${theme.palette.colors?.grey_100 || theme.palette.divider}`,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  background: theme.palette.colors?.white || theme.palette.background.paper,
  flexShrink: 0,

  '&:hover': {
    borderColor: theme.palette.colors?.grey_200 || theme.palette.grey[200],
    background: theme.palette.colors?.grey_50 || theme.palette.grey[50],
  },

  '&:active': {
    transform: 'scale(0.98)',
  },

  [theme.breakpoints.down('sm')]: {
    width: rem(40),
    height: rem(40),
  },
}));

export const PageContent = styled(Box, { shouldForwardProp: (prop) => prop !== '$alone' })<{ $alone: boolean }>(({ theme, $alone }) => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  background: theme.palette.colors?.white || theme.palette.background.paper,
  borderRadius: $alone ? rem(8) : '0px 0px 8px 8px',
  minHeight: rem(200),
  padding: `${$alone ? theme.spacing(2.5) : 0} ${theme.spacing(2.5)}`,
  paddingBottom: theme.spacing(2.5),
  boxSizing: 'border-box',

  [theme.breakpoints.down('md')]: {
    padding: `${$alone ? theme.spacing(2) : 0} ${theme.spacing(2)}`,
    paddingBottom: theme.spacing(2),
  },

  [theme.breakpoints.down('sm')]: {
    padding: `0 ${theme.spacing(1.5)}`,
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1.5),
  },
}));

export const DropdownWrapper = styled(Box)(({ theme }) => ({
  minWidth: rem(200),
  display: 'flex',
  alignItems: 'center',

  [theme.breakpoints.down('sm')]: {
    flex: '1 1 100%',
    '& > *': { width: '100%' },
  },
}));
