import { Box, ButtonBase, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../components/UI/Typography/utility';
import { floowColors } from '../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;

/** This window stays dark in both modes */
export const paper = (theme: Theme) => ({
  width: '100%',
  maxWidth: rem(500),
  margin: rem(16),
  padding: `${rem(34)} ${rem(34)} ${rem(28)}`,
  borderRadius: rem(40),
  background: 'radial-gradient(120% 70% at 100% 0, #38424B 0, #1C2127 48%, #14171C 100%)',
  color: floowColors.white,
  textAlign: 'center',
  [theme.breakpoints.down('sm')]: { maxWidth: '100%', maxHeight: '96dvh', margin: 0, padding: `${rem(26)} ${rem(18)} ${rem(18)}`, borderRadius: `${rem(34)} ${rem(34)} 0 0` },
});
export const container = (theme: Theme) => ({ [theme.breakpoints.down('sm')]: { alignItems: 'flex-end' } });
export const backdrop = { backgroundColor: 'rgba(17,20,24,.62)' };

const tick = keyframes`from { transform: scale(0); } to { transform: none; }`;

export const Picture = styled('svg')(({ theme }) => ({
  display: 'block',
  width: '100%',
  maxWidth: rem(372),
  margin: '0 auto',
  '& .screen': { fill: LIME, transition: 'fill .35s' },
  '& .lit': { transition: 'opacity .35s' },
  '& .off .screen': { fill: '#1A1F25' },
  '& .off .lit': { opacity: 0 },
  '& .tick': { transformBox: 'fill-box', transformOrigin: 'center', animation: `${tick} .3s cubic-bezier(.3,1.6,.5,1) both` },
  // One screen after the other
  '& .second *, & .second': { transitionDelay: '.18s', animationDelay: '.18s' },
  '& .third *, & .third': { transitionDelay: '.36s', animationDelay: '.36s' },
  '@media (prefers-reduced-motion: reduce)': { '& *': { animation: 'none !important', transition: 'none !important' } },
  [theme.breakpoints.down('sm')]: { maxWidth: rem(290) },
}));

export const Words = styled(Box)(({ theme }) => ({
  '& h2': { margin: `${rem(28)} 0 ${rem(9)}`, fontSize: rem(35), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.055em' },
  '& p': { maxWidth: rem(390), margin: '0 auto', color: '#C3CACE', fontSize: rem(17), lineHeight: 1.42, letterSpacing: '-0.015em' },
  '& p.failed': { marginTop: rem(14), padding: `${rem(12)} ${rem(16)}`, borderRadius: rem(16), backgroundColor: 'rgba(255,154,143,.14)', color: '#FFC9C2', fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { '& h2': { marginTop: rem(22), fontSize: rem(29) } },
}));

export const Buttons = styled(Box)({ display: 'grid', gap: rem(9), marginTop: rem(24) });

export const Big = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$main' })<{ $main?: boolean }>(({ $main }) => ({
  width: '100%',
  minHeight: rem(60),
  borderRadius: rem(20),
  backgroundColor: $main ? LIME : 'rgba(255,255,255,.1)',
  color: $main ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  '&:hover': { filter: 'brightness(1.08)' },
  '&.Mui-disabled': { opacity: 0.5 },
  '&:focus-visible': { outline: `3px solid ${floowColors.white}`, outlineOffset: 3 },
}));
