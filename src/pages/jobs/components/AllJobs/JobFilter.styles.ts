import { Box, ButtonBase, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** The filter stays dark in both modes */
const NIGHT = 'radial-gradient(120% 90% at 100% 0, #38424B 0, #1C2127 48%, #14171C 100%)';
const ON_DARK = '#C3CACE';
const GLASS = 'rgba(255,255,255,.1)';
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const focus = { '&:focus-visible': { outline: `2px solid ${floowColors.white}`, outlineOffset: 2 } };
const calm = { '@media (prefers-reduced-motion: reduce)': { transition: 'none' } };

export const Panel = styled(Box)({ marginTop: rem(16), padding: `${rem(24)} ${rem(26)}`, borderRadius: rem(30), background: NIGHT, color: floowColors.white, containerType: 'inline-size' });

/** On a phone and a tablet it comes up from the bottom */
export const paper = (theme: Theme) => ({
  width: '100%',
  maxWidth: rem(620),
  maxHeight: '94dvh',
  margin: 0,
  borderRadius: `${rem(32)} ${rem(32)} 0 0`,
  background: NIGHT,
  color: floowColors.white,
  [theme.breakpoints.down('sm')]: { maxWidth: '100%' },
});
export const container = { alignItems: 'flex-end' };
export const backdrop = { backgroundColor: 'rgba(17,20,24,.6)' };
export const Inside = styled(Box)({ containerType: 'inline-size', overflowY: 'auto', padding: `${rem(22)} ${rem(16)} ${rem(18)}` });
export const Foot = styled(Box)({ flex: 'none', display: 'flex', gap: rem(9), padding: `${rem(10)} ${rem(16)} ${rem(16)}`, '& > :last-child': { flex: 1 } });

export const Charts = styled(Box)({
  display: 'grid',
  gap: rem(24),
  // Side by side when there is room for both
  '@container (min-width: 640px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: rem(24) },
  '@container (min-width: 900px)': { gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', columnGap: rem(38) },
});
export const Part = styled('section')({
  minWidth: 0,
  '& > header': { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: rem(10) },
  '& h2': { margin: 0, fontSize: rem(19), fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& header > span': { color: LIME, fontSize: rem(15.5), fontWeight: Bold._600, letterSpacing: '-0.02em', textAlign: 'right' },
  '@container (max-width: 360px)': { '& h2': { fontSize: rem(17) }, '& header > span': { fontSize: rem(14.5) } },
});

/** The same height for the bars and for the boxes to type in, so nothing jumps */
export const Stage = styled(Box)({ height: rem(154), marginTop: rem(6) });
export const Bars = styled(Box, hide$)<{ $count: number }>(({ $count }) => ({ display: 'grid', gridTemplateColumns: `repeat(${$count}, minmax(0, 1fr))`, gap: $count > 6 ? 'clamp(2px, .8cqw, 5px)' : 'clamp(5px, 1.2cqw, 9px)', height: '100%' }));
const narrow = { fontSize: rem(12), letterSpacing: '-0.045em' };
export const BarButton = styled(ButtonBase, hide$)<{ $lit: boolean; $empty: boolean }>(({ $lit, $empty }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  minWidth: 0,
  borderRadius: rem(9),
  color: $lit ? floowColors.white : '#A9B2B8',
  fontFamily: 'inherit',
  fontSize: rem(13),
  lineHeight: 1.25,
  fontWeight: Bold._600,
  letterSpacing: '-0.02em',
  '& b': { fontWeight: 'inherit', lineHeight: 1.5 },
  '& i': { display: 'block', width: '100%', borderRadius: rem(8), backgroundColor: $lit ? ($empty ? '#5B7A2A' : LIME) : '#414B53', transition: 'height .35s cubic-bezier(.2,.8,.2,1), background-color .2s', ...calm },
  // Room for two lines everywhere, so the two charts stand on the same line
  '& small': { minHeight: '2.5em', marginTop: rem(7), fontSize: 'inherit', textAlign: 'center' },
  '& small span': { display: 'block', whiteSpace: 'nowrap' },
  '@container (max-width: 360px)': narrow,
  '@container (min-width: 640px) and (max-width: 900px)': narrow,
  '@media (hover: hover)': { '&:hover i': { filter: 'brightness(1.18)' } },
  ...focus,
}));

export const Typed = styled(Box)({ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: rem(8), height: '100%' });
export const TypedBox = styled('label')({
  display: 'flex',
  alignItems: 'center',
  gap: rem(9),
  minHeight: rem(48),
  padding: `0 ${rem(14)}`,
  borderRadius: rem(15),
  backgroundColor: GLASS,
  color: ON_DARK,
  fontSize: rem(16),
  '& span': { flex: 'none', minWidth: rem(42) },
  '& input': { flex: 1, minWidth: 0, height: rem(46), padding: 0, border: 0, outline: 0, background: 'transparent', color: floowColors.white, colorScheme: 'dark', font: 'inherit', fontWeight: Bold._600 },
  '& input::placeholder': { color: '#8E979D', opacity: 1 },
  '&:focus-within': { outline: `2px solid ${LIME}` },
});

export const Quick = styled(Box)({ display: 'flex', flexWrap: 'wrap', gap: rem(7), marginTop: rem(14) });
export const QuickButton = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  minHeight: rem(42),
  padding: `0 ${rem(13)}`,
  borderRadius: rem(14),
  backgroundColor: $on ? floowColors.white : GLASS,
  color: $on ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  letterSpacing: '-0.02em',
  whiteSpace: 'nowrap',
  '&:hover': { filter: 'brightness(1.15)' },
  ...focus,
}));

export const Lists = styled(Box)({
  flex: 1,
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(10),
  '@container (min-width: 640px)': { gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))' },
});
export const ListBox = styled(Box)({
  minWidth: 0,
  '& label': { display: 'block', marginBottom: rem(5), color: ON_DARK, fontSize: rem(14.5), fontWeight: Bold._600 },
  '& .MuiInputBase-root': { minHeight: rem(48), padding: `0 ${rem(34)} 0 ${rem(13)}`, borderRadius: rem(14), backgroundColor: GLASS, color: floowColors.white, fontFamily: 'inherit' },
  // Smaller than 16px makes an iPhone zoom in
  '& .MuiInputBase-input': { padding: 0, fontSize: rem(16), fontWeight: Bold._600, letterSpacing: '-0.02em', textOverflow: 'ellipsis' },
  '& .MuiInputBase-input::placeholder': { color: ON_DARK, opacity: 1 },
  '& .MuiInputBase-root.Mui-focused': { outline: `2px solid ${LIME}` },
  '& .MuiAutocomplete-endAdornment': { position: 'absolute', right: rem(6), top: '50%', transform: 'translateY(-50%)' },
  '& .MuiSvgIcon-root': { color: ON_DARK },
});

export const Done = styled(ButtonBase, hide$)<{ $main?: boolean }>(({ $main }) => ({
  minHeight: rem(48),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(16),
  backgroundColor: $main ? LIME : GLASS,
  color: $main ? INK : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  letterSpacing: '-0.025em',
  whiteSpace: 'nowrap',
  '&:hover': { filter: 'brightness(1.08)' },
  '&.Mui-disabled': { opacity: 0.5 },
  ...focus,
}));
/** The lists and the buttons: next to each other when there is room */
export const Bottom = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
  marginTop: rem(20),
  paddingTop: rem(18),
  borderTop: '1px solid rgba(255,255,255,.12)',
  '@container (min-width: 900px)': { flexDirection: 'row', alignItems: 'flex-end' },
});
export const End = styled(Box)({ display: 'flex', justifyContent: 'flex-end', gap: rem(8), marginLeft: 'auto' });
