import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { muted } from '../JobOverview/JobOverview.styles';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const soft = (theme: Theme) => (isDark(theme) ? 'rgba(255,255,255,.07)' : '#F3F5F0');
const green = (theme: Theme) => (isDark(theme) ? '#B7F25A' : '#3F6B0B');
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 } });
const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;
const slide = keyframes`from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; }`;

const surface = (theme: Theme) => ({ backgroundColor: theme.palette.colors.white, backgroundImage: 'none', color: theme.palette.text.primary });
/** A small menu under the button */
export const menu = (theme: Theme) => ({
  ...surface(theme),
  boxSizing: 'border-box',
  width: rem(344),
  maxHeight: 'calc(100dvh - 32px)',
  marginTop: rem(8),
  padding: rem(8),
  borderRadius: rem(24),
  boxShadow: `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.14 : 0.07)}, 0 24px 60px -18px rgba(20,23,28,${isDark(theme) ? 0.9 : 0.34})`,
});
/** On a phone it comes up from the bottom */
export const sheet = (theme: Theme) => ({ ...surface(theme), width: '100%', maxWidth: '100%', maxHeight: '92dvh', margin: 0, padding: `${rem(14)} ${rem(10)}`, borderRadius: `${rem(28)} ${rem(28)} 0 0` });
export const sheetContainer = { alignItems: 'flex-end' };
export const Scroll = styled(Box)({ flex: 1, minHeight: 0, overflowY: 'auto' });
export const Name = styled('h2')({ margin: 0, padding: `${rem(8)} ${rem(14)}`, fontSize: rem(23), fontWeight: Bold._700, letterSpacing: '-0.045em' });
export const Line = styled('hr')(({ theme }) => ({ height: 1, margin: `${rem(6)} ${rem(12)}`, border: 0, backgroundColor: theme.palette.divider }));

const line = (theme: Theme) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  width: '100%',
  minHeight: rem(46),
  gap: rem(12),
  padding: `0 ${rem(10)} 0 ${rem(14)}`,
  borderRadius: rem(14),
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._500,
  letterSpacing: '-0.02em',
  textAlign: 'left' as const,
  '& svg': { flex: 'none' },
  '@media (hover: hover)': { '&:hover': { backgroundColor: soft(theme) } },
  ...focus(theme),
  [theme.breakpoints.down('sm')]: { minHeight: rem(52), fontSize: rem(17) },
});
/** "Price: Any price", opens its choices */
export const Row = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  ...line(theme),
  '& > b': { ...cut, flex: 1, minWidth: 0, color: $on ? green(theme) : muted(theme), fontWeight: $on ? Bold._700 : Bold._500, textAlign: 'right' },
  '& > svg': { fontSize: rem(21), color: muted(theme) },
}));
export const Back = styled(ButtonBase)(({ theme }) => ({ ...line(theme), gap: rem(6), paddingLeft: rem(6), fontWeight: Bold._700, letterSpacing: '-0.03em', [theme.breakpoints.down('sm')]: { minHeight: rem(50), fontSize: rem(19) } }));
export const Inside = styled(Box)({ animation: `${slide} .2s cubic-bezier(.2,.8,.2,1)`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } });
export const Choice = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  ...line(theme),
  gap: rem(10),
  fontWeight: $on ? Bold._700 : Bold._500,
  '& > span': { ...cut, flex: 1, minWidth: 0 },
  '& > small': { flex: 'none', color: muted(theme), fontSize: rem(15), fontWeight: Bold._500 },
  '& > i': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(22), color: green(theme) },
  '& > i svg': { fontSize: rem(22) },
}));
export const Clear = styled(ButtonBase)(({ theme }) => ({ ...line(theme), color: muted(theme), fontWeight: Bold._600 }));
export const Quiet = styled('p')(({ theme }) => ({ margin: 0, padding: `${rem(10)} ${rem(14)}`, color: muted(theme), fontSize: rem(15.5), lineHeight: 1.45 }));

export const Typed = styled(Box)({ display: 'flex', gap: rem(8), padding: rem(8) });
export const TypedBox = styled('label')(({ theme }) => ({ flex: 1, minWidth: 0, color: muted(theme), fontSize: rem(14.5), fontWeight: Bold._600 }));
export const Input = styled('input')(({ theme }) => ({
  display: 'block',
  boxSizing: 'border-box',
  width: '100%',
  height: rem(48),
  marginTop: rem(4),
  padding: `0 ${rem(11)}`,
  border: 0,
  borderRadius: rem(13),
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  colorScheme: theme.palette.mode,
  fontFamily: 'inherit',
  // Smaller than 16px makes an iPhone zoom in when the box is tapped
  fontSize: rem(16),
  fontWeight: Bold._600,
  letterSpacing: '-0.02em',
  '&:focus': { outline: `2px solid ${brandFocusColor(theme)}` },
}));
export const Show = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: '100%',
  minHeight: rem(56),
  marginTop: rem(10),
  borderRadius: rem(18),
  backgroundColor: isDark(theme) ? floowColors.brand.lime : floowColors.brand.ink,
  color: isDark(theme) ? floowColors.brand.ink : floowColors.white,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  letterSpacing: '-0.03em',
  ...focus(theme),
}));
