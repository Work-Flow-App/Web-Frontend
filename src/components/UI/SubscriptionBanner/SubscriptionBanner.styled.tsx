import { styled, Box, ButtonBase } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { rem } from '../Typography/utility';
import type { AlertSeverity } from './SubscriptionBanner.types';
import { floowColors } from '../../../theme/colors';

const LIME = floowColors.brand.lime;

const toneFor = (severity: AlertSeverity, dark: boolean) => {
  if (severity === 'error') return { accent: dark ? '#F87171' : '#DC2626', chipText: '#fff', chip: dark ? '#DC2626' : '#DC2626' };
  if (severity === 'warning') return { accent: dark ? '#FBBF24' : '#B45309', chipText: '#1F1300', chip: '#FBBF24' };
  return { accent: dark ? LIME : floowColors.brand.limeText, chipText: floowColors.brand.ink, chip: LIME };
};

export const BannerWrapper = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2, 0),
  [theme.breakpoints.down('sm')]: { padding: theme.spacing(1.5, 2, 0) },
}));

export const Banner = styled(Box, {
  shouldForwardProp: (prop) => prop !== '$severity',
})<{ $severity: AlertSeverity }>(({ theme, $severity }) => {
  const dark = theme.palette.mode === 'dark';
  const tone = toneFor($severity, dark);
  return {
    display: 'flex',
    alignItems: 'center',
    gap: rem(14),
    padding: `${rem(5)} ${rem(8)}`,
    borderRadius: rem(12),
    border: `1px solid ${alpha(tone.accent, dark ? 0.35 : 0.3)}`,
    backgroundColor: alpha(tone.accent, dark ? 0.12 : 0.07),
    // Phones: icon, text and close on top, the button on its own row below
    [theme.breakpoints.down('sm')]: {
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      padding: rem(12),
      gap: rem(12),
    },
  };
});

export const BannerIcon = styled(Box, {
  shouldForwardProp: (prop) => prop !== '$severity',
})<{ $severity: AlertSeverity }>(({ theme, $severity }) => {
  const tone = toneFor($severity, theme.palette.mode === 'dark');
  return {
    width: rem(28),
    height: rem(28),
    // A phone needs the room for the words
    [theme.breakpoints.down('sm')]: { display: 'none' },
    flex: 'none',
    borderRadius: rem(10),
    display: 'grid',
    placeItems: 'center',
    backgroundColor: tone.chip,
    color: tone.chipText,
    '& svg': { fontSize: rem(20) },
  };
});

/** One low line, because it stays at the top while the page scrolls. Stacked on a phone, where it scrolls away. */
export const BannerBody = styled(Box)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: `${rem(1)} ${rem(12)}`,
  [theme.breakpoints.down('sm')]: { flex: `1 0 calc(100% - ${rem(60)})`, flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch', gap: rem(4) },
}));

export const BannerTitle = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(14),
  fontWeight: 700,
  lineHeight: 1.35,
  color: theme.palette.text.primary,
}));

export const BannerText = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(13),
  lineHeight: 1.4,
  color: alpha(theme.palette.text.primary, 0.78),
}));

export const TrialTrack = styled(Box)(({ theme }) => ({
  flex: `0 1 ${rem(120)}`,
  height: rem(5),
  borderRadius: rem(5),
  overflow: 'hidden',
  backgroundColor: alpha(theme.palette.text.primary, 0.12),
  [theme.breakpoints.down('sm')]: { flex: 'none' },
}));

export const TrialFill = styled(Box, {
  shouldForwardProp: (prop) => prop !== '$pct' && prop !== '$severity',
})<{ $pct: number; $severity: AlertSeverity }>(({ $pct, $severity }) => ({
  height: '100%',
  width: `${$pct}%`,
  borderRadius: rem(5),
  backgroundColor: $severity === 'error' ? '#DC2626' : $severity === 'warning' ? '#F59E0B' : LIME,
  transition: 'width 0.4s ease',
}));

export const BannerAction = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== '$severity',
})<{ $severity: AlertSeverity }>(({ theme, $severity }) => {
  const dark = theme.palette.mode === 'dark';
  const solid = $severity !== 'info';
  const tone = toneFor($severity, dark);
  return {
    flex: 'none',
    fontFamily: 'inherit',
    fontSize: rem(13),
    fontWeight: 700,
    minHeight: rem(34),
    padding: `${rem(6)} ${rem(16)}`,
    borderRadius: rem(10),
    whiteSpace: 'nowrap',
    backgroundColor: solid ? tone.chip : dark ? LIME : floowColors.brand.ink,
    color: solid ? tone.chipText : dark ? floowColors.brand.ink : '#fff',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      transform: 'translateY(-1px)',
      boxShadow: `0 ${rem(6)} ${rem(16)} -${rem(6)} ${alpha(solid ? tone.chip : '#000', 0.6)}`,
    },
    '&:focus-visible': { outline: `2px solid ${tone.accent}`, outlineOffset: 2 },
    [theme.breakpoints.down('sm')]: { order: 1, flex: '0 0 auto', minHeight: rem(44) },
  };
});

export const BannerDismiss = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(32),
  height: rem(32),
  borderRadius: rem(8),
  color: alpha(theme.palette.text.primary, 0.65),
  '& svg': { fontSize: rem(18) },
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.08) },
  '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
}));
