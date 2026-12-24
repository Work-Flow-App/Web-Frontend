import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { muted } from '../JobOverview/JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const RED = '#C93A2B';
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const appear = keyframes`from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; }`;
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };

/** Turns black once every form is in */
export const Card = styled('section', hide$)<{ $complete: boolean }>(({ theme, $complete }) => ({
  overflow: 'hidden',
  borderRadius: rem(28),
  backgroundColor: $complete ? (isDark(theme) ? '#20252C' : INK) : theme.palette.colors.white,
  color: $complete ? floowColors.white : theme.palette.text.primary,
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.14 : 0.06)}${isDark(theme) ? '' : ', 0 26px 44px -34px rgba(20,23,28,.5)'}`,
  transition: 'background-color .4s, color .4s',
}));

export const Head = styled('header', hide$)<{ $complete: boolean }>(({ theme, $complete }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: rem(14),
  padding: `${rem(28)} ${rem(30)} 0`,
  '& h2': { margin: 0, fontSize: rem(32), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& p': { margin: `${rem(6)} 0 0`, color: $complete ? '#B9C0C5' : muted(theme), fontSize: rem(16.5), lineHeight: 1.45, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(22)} ${rem(18)} 0`, '& h2': { fontSize: rem(26) } },
}));

export const HeadButton = styled(ButtonBase, hide$)<{ $strong?: boolean }>(({ theme, $strong }) => ({
  minHeight: rem(48),
  gap: rem(8),
  padding: `0 ${rem(18)}`,
  borderRadius: rem(15),
  backgroundColor: $strong ? LIME : undefined,
  color: $strong ? INK : 'inherit',
  boxShadow: $strong ? undefined : 'inset 0 0 0 1px color-mix(in srgb, currentColor 22%, transparent)',
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  '&.Mui-disabled': { opacity: 0.55 },
  '&:focus-visible': { outline: `2px solid ${$strong ? 'currentColor' : brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const Stamps = styled('ul')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(${rem(138)}, 1fr))`,
  gap: `${rem(26)} ${rem(8)}`,
  listStyle: 'none',
  margin: 0,
  padding: `${rem(28)} ${rem(22)} ${rem(28)}`,
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: `${rem(20)} ${rem(6)}`, padding: `${rem(22)} ${rem(8)} ${rem(22)}` },
}));

export const Stamp = styled(ButtonBase, hide$)<{ $open: boolean; $complete: boolean; $bad: boolean }>(({ theme, $open, $complete, $bad }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  width: '100%',
  height: '100%',
  padding: `${rem(12)} ${rem(8)}`,
  borderRadius: rem(20),
  color: 'inherit',
  fontFamily: 'inherit',
  textAlign: 'center',
  backgroundColor: $open ? alpha(theme.palette.text.primary, 0.06) : undefined,
  '&:hover .circle': { transform: 'scale(1.05)' },
  '&:focus-visible': { outline: `2px solid ${$complete ? LIME : brandFocusColor(theme)}`, outlineOffset: -2 },
  '& b': { marginTop: rem(12), fontSize: rem(16), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.015em', overflowWrap: 'anywhere' },
  '& small': { marginTop: rem(3), color: $bad ? (isDark(theme) ? '#FF9A8F' : '#B42318') : $complete ? '#B9C0C5' : muted(theme), fontSize: rem(14.5), lineHeight: 1.35, fontWeight: Bold._600, overflowWrap: 'anywhere' },
}));

const circle = { display: 'grid', placeItems: 'center', flex: 'none', width: rem(100), height: rem(100), borderRadius: '50%', transition: 'transform .16s', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } };

export const Done = styled('span')({ ...circle, backgroundColor: LIME, color: INK, boxShadow: `inset 0 0 0 5px ${LIME}, inset 0 0 0 7px rgba(20,23,28,.8)`, '& svg': { fontSize: rem(50) } });
export const No = styled('span')({ ...circle, backgroundColor: RED, color: floowColors.white, fontSize: rem(29), fontWeight: Bold._700, letterSpacing: '-0.03em' });
export const Missing = styled('span')(({ theme }) => ({ ...circle, boxSizing: 'border-box', border: `2.5px dashed ${alpha(theme.palette.text.primary, 0.4)}`, '& svg': { fontSize: rem(40) } }));
/** Fills up as the worker answers */
export const Ring = styled('span', hide$)<{ $part: number }>(({ theme, $part }) => ({
  ...circle,
  background: `conic-gradient(${LIME} ${$part}%, ${isDark(theme) ? '#465160' : '#E1E5DC'} 0)`,
  '& > span': { display: 'grid', placeItems: 'center', width: rem(82), height: rem(82), borderRadius: '50%', backgroundColor: theme.palette.colors.white },
}));

export const Below = styled(Box)(({ theme }) => ({
  scrollMarginBlock: rem(90),
  padding: `${rem(24)} ${rem(30)}`,
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: isDark(theme) ? 'rgba(255,255,255,.04)' : '#F4F6F1',
  animation: `${appear} .22s ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  '& h3': { margin: `0 0 ${rem(16)}`, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em', overflowWrap: 'anywhere' },
  '& .row': { display: 'flex', flexWrap: 'wrap', gap: rem(10) },
  '&.problem': { padding: rem(14), backgroundColor: RED },
  [theme.breakpoints.down('sm')]: { padding: rem(18), '&.problem': { padding: rem(10) } },
}));

export const Person = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(60),
  gap: rem(11),
  padding: `0 ${rem(22)} 0 ${rem(9)}`,
  borderRadius: rem(30),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.text.primary, 0.14)}`,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '&.words': { padding: `0 ${rem(22)}` },
  '&:hover': { boxShadow: `inset 0 0 0 2px ${theme.palette.text.primary}` },
  '&.Mui-disabled': { opacity: 0.5 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const Note = styled('p')(({ theme }) => ({ margin: `${rem(14)} ${rem(6)} 0`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.5, fontWeight: Bold._600 }));

export const Pick = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  justifyContent: 'flex-start',
  minHeight: rem(60),
  gap: rem(14),
  padding: `${rem(8)} ${rem(18)}`,
  borderRadius: rem(18),
  backgroundColor: $on ? (isDark(theme) ? 'rgba(163,230,53,.18)' : '#EAF7D3') : alpha(theme.palette.text.primary, 0.05),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  textAlign: 'left',
  overflowWrap: 'anywhere',
  '& .box': { display: 'grid', placeItems: 'center', flex: 'none', width: rem(28), height: rem(28), borderRadius: rem(9), color: INK, backgroundColor: $on ? LIME : 'transparent', boxShadow: $on ? undefined : `inset 0 0 0 2px ${alpha(theme.palette.text.primary, 0.35)}` },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
export const Picks = styled(Box)({ display: 'grid', gap: rem(8), maxHeight: '46vh', overflowY: 'auto', margin: `${rem(20)} ${rem(-4)} 0`, padding: rem(4) });
