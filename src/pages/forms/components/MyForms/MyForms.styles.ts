import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const FOLD = 30;
const FOLD_LIFTED = 48;
const paperShape = (fold: number) => `polygon(0 0, calc(100% - ${fold}px) 0, 100% ${fold}px, 100% 100%, 0 100%)`;
const LIFT = '.32s cubic-bezier(.3, 1.5, .5, 1)';

export const Heading = styled('h2')(({ theme }) => ({
  margin: `${rem(40)} 0 ${rem(4)}`,
  color: theme.palette.text.primary,
  fontSize: rem(26),
  lineHeight: 1.2,
  fontWeight: Bold._700,
  letterSpacing: '-0.035em',
}));
export const Lead = styled('p')(({ theme }) => ({ margin: `0 0 ${rem(18)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.5, fontWeight: Bold._600 }));

export const Grid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${rem(250)}), 1fr))`,
  gap: rem(18),
  [theme.breakpoints.down('sm')]: { gap: rem(12) },
}));

/** A sheet of paper with a folded corner */
export const Sheet = styled('article')(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  filter: isDark(theme) ? 'none' : 'drop-shadow(0 8px 12px rgba(20,23,28,.1))',
  '& > .paper': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    flex: 1,
    minHeight: rem(236),
    padding: `${rem(22)} ${rem(20)} ${rem(18)}`,
    borderRadius: rem(10),
    clipPath: paperShape(FOLD),
    transition: `clip-path ${LIFT}`,
    backgroundColor: theme.palette.colors.white,
    color: theme.palette.text.primary,
    fontFamily: 'inherit',
    textAlign: 'left',
  },
  '& > .paper::after': { content: '""', position: 'absolute', top: 0, right: 0, width: FOLD, height: FOLD, backgroundColor: isDark(theme) ? '#465160' : '#D9DED3', clipPath: 'polygon(0 0, 0 100%, 100% 100%)', transition: `width ${LIFT}, height ${LIFT}, background-color .2s` },
  '& > .paper:focus-visible': { outline: `3px solid ${brandFocusColor(theme)}`, outlineOffset: -5 },
  '& > button.paper:hover b': { textDecoration: 'underline', textUnderlineOffset: rem(4) },
  // The corner turns over in our green when you point at a form you can open
  '&:hover > button.paper, & > button.paper:focus-visible': { clipPath: paperShape(FOLD_LIFTED) },
  '&:hover > button.paper::after, & > button.paper:focus-visible::after': { width: FOLD_LIFTED, height: FOLD_LIFTED, backgroundColor: floowColors.brand.lime },
  '@media (prefers-reduced-motion: reduce)': { '& > .paper, & > .paper::after': { transition: 'none' } },
  '& b': { display: 'block', paddingRight: rem(24), fontSize: rem(20.5), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.03em', overflowWrap: 'anywhere' },
  '& small': { display: 'block', marginTop: rem(4), color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& .lines': { display: 'grid', alignContent: 'start', flex: 1, margin: `${rem(14)} 0` },
  '& .lines > span': { overflow: 'hidden', padding: `${rem(7)} 0`, borderBottom: `1px solid ${alpha(theme.palette.text.primary, 0.13)}`, fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._600, textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  [theme.breakpoints.down('sm')]: { '& > .paper': { minHeight: rem(150) } },
}));

export const More = styled(ButtonBase)(({ theme }) => ({
  position: 'absolute',
  right: rem(8),
  bottom: rem(6),
  width: rem(46),
  height: rem(46),
  borderRadius: '50%',
  color: theme.palette.text.primary,
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.07) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -2 },
}));
