import { styled, Box, Button, Paper } from '@mui/material';
import { rem } from '../../components/UI/Typography/utility';
import { floowColors } from '../../theme/colors';

export const SectionWrapper = styled(Paper)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: rem(32),
  gap: theme.spacing(3),
  borderRadius: rem(16),

  [theme.breakpoints.down('sm')]: {
    padding: rem(24),
  },
}));

export const SectionHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
}));

/** The plan the company is on, in the brand ink so it reads as the main thing on the page. */
export const PlanPanel = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: rem(20),
  padding: rem(24),
  borderRadius: rem(14),
  backgroundColor: floowColors.brand.ink,
  color: floowColors.white,
  // Keeps the panel's edge visible on the dark theme's own dark background
  border: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : 'transparent'}`,
}));

export const PlanText = styled(Box)({ flex: `1 1 ${rem(280)}`, minWidth: 0 });

export const PlanNameRow = styled(Box)({ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: rem(12) });

export const PlanName = styled('h3')({
  margin: 0,
  fontSize: rem(28),
  fontWeight: 800,
  lineHeight: 1.2,
  letterSpacing: '-0.02em',
});

export const PlanDate = styled('p')({ margin: `${rem(8)} 0 0`, fontSize: rem(15), fontWeight: 600 });

export const PlanDetail = styled('p')({
  margin: `${rem(4)} 0 0`,
  maxWidth: rem(480),
  fontSize: rem(14),
  lineHeight: 1.5,
  color: 'rgba(255, 255, 255, 0.75)',
});

export const PlanButton = styled(Button)({
  flexShrink: 0,
  backgroundColor: floowColors.brand.lime,
  color: floowColors.brand.ink,
  '&:hover': { backgroundColor: floowColors.brand.lime, filter: 'brightness(0.93)' },
  '&:focus-visible': { outline: `2px solid ${floowColors.white}`, outlineOffset: rem(2) },
});

export const Block = styled('section')({ display: 'flex', flexDirection: 'column', gap: rem(12) });

export const BlockTitle = styled('h3')({ margin: 0, fontSize: rem(16), fontWeight: 700 });

export const Message = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: rem(12),
  color: theme.palette.text.secondary,
}));

export const ManageList = styled('div')(({ theme }) => ({ borderTop: `1px solid ${theme.palette.divider}` }));

export const ManageRow = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: rem(12),
  padding: `${rem(18)} 0`,
  '&:not(:last-of-type)': { borderBottom: `1px solid ${theme.palette.divider}` },
  '&:last-of-type': { paddingBottom: 0 },
}));

export const ManageText = styled('div')(({ theme }) => ({
  flex: `1 1 ${rem(240)}`,
  minWidth: 0,
  fontSize: rem(14),
  color: theme.palette.text.secondary,
  '& strong': { display: 'block', fontSize: rem(15), color: theme.palette.text.primary },
}));

export const ActionsRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2),
  flexWrap: 'wrap',
}));

export const StepperControl = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(1, 0),
}));

export const StepperCount = styled(Box)(() => ({
  fontFamily: "'Manrope', sans-serif",
  fontWeight: 700,
  fontSize: rem(24),
  minWidth: rem(32),
  textAlign: 'center',
}));
