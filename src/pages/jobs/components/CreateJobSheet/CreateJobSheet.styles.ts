import { styled } from '@mui/material/styles';
import { IconButton } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';

export const SHEET_WIDTH = 640;

export const backdropSx = (dark: boolean) => ({
  backgroundColor: dark ? 'rgba(0,0,0,0.55)' : 'rgba(238,237,231,0.6)',
  backdropFilter: 'blur(6px)',
});

export const Frame = styled('div')({
  position: 'fixed',
  inset: 0,
  display: 'flex',
  outline: 'none',
  pointerEvents: 'none',
});

/** Left side on wide screens: the live work-order ticket */
export const TicketArea = styled('div')({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: rem(40),
});

export const Sheet = styled('div')(({ theme }) => ({
  pointerEvents: 'auto',
  marginLeft: 'auto',
  width: '100%',
  height: '100%',
  backgroundColor: theme.palette.background.paper,
  borderRadius: 0,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  [theme.breakpoints.up('lg')]: {
    width: rem(SHEET_WIDTH),
    borderRadius: `${rem(28)} 0 0 ${rem(28)}`,
    boxShadow: `${rem(-30)} 0 ${rem(80)} rgba(21,23,26,0.10)`,
  },
}));

export const Header = styled('div')(({ theme }) => ({
  padding: `${rem(18)} ${rem(18)} 0`,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
  userSelect: 'none',
  [theme.breakpoints.up('sm')]: { padding: `${rem(30)} ${rem(36)} 0`, gap: rem(20) },
}));

export const TitleRow = styled('div')({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: rem(16) });

export const TitleText = styled('div')({ display: 'flex', flexDirection: 'column', gap: rem(4), minWidth: 0 });

export const Title = styled('h2')(({ theme }) => ({
  margin: 0,
  fontSize: rem(22),
  fontWeight: 600,
  letterSpacing: rem(-0.3),
  [theme.breakpoints.up('sm')]: { fontSize: rem(24) },
}));

export const StepLine = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(13),
  color: theme.palette.text.secondary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}));

export const CloseButton = styled(IconButton)(({ theme }) => ({
  width: rem(44),
  height: rem(44),
  borderRadius: rem(14),
  border: `1px solid ${theme.palette.divider}`,
}));

export const Body = styled('div')(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: rem(18),
  borderTop: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.up('sm')]: { padding: `${rem(22)} ${rem(32)}` },
}));

export const Footer = styled('div')(({ theme }) => ({
  padding: `${rem(12)} ${rem(18)} calc(${rem(12)} + env(safe-area-inset-bottom))`,
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  display: 'flex',
  alignItems: 'center',
  gap: rem(10),
  userSelect: 'none',
  [theme.breakpoints.up('sm')]: { padding: `${rem(16)} ${rem(32)}` },
}));

export const Spacer = styled('div')({ flex: 1 });

export const nextButtonSx = { flex: { xs: 1, sm: 'none' }, minWidth: rem(120) } as const;
