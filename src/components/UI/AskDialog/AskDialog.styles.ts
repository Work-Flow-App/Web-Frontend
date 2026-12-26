import { Box, ButtonBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../Typography/utility';
import { brandFocusColor } from '../../../theme/brandSurfaces';
import { floowColors } from '../../../theme/colors';
import type { AskChoice } from './AskDialog';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';

export const container = (theme: Theme) => ({ [theme.breakpoints.down('sm')]: { alignItems: 'flex-end' } });
export const paper = (theme: Theme) => ({
  width: '100%',
  maxWidth: rem(460),
  margin: rem(16),
  padding: `${rem(32)} ${rem(28)} ${rem(24)}`,
  borderRadius: rem(28),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: 'none',
  color: theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: { width: `calc(100% - ${rem(16)})`, margin: rem(8), padding: `${rem(28)} ${rem(20)} ${rem(18)}` },
});

export const Title = styled('h2')({ margin: 0, fontSize: rem(30), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.04em', overflowWrap: 'anywhere' });
export const Text = styled('p')(({ theme }) => ({ margin: `${rem(10)} 0 0`, color: isDark(theme) ? '#AEB4BA' : '#5A6165', fontSize: rem(17), lineHeight: 1.5, fontWeight: Bold._600, overflowWrap: 'anywhere' }));
export const Choices = styled(Box)({ display: 'grid', gap: rem(10), marginTop: rem(26) });

const look = (theme: Theme) => ({
  main: { backgroundColor: floowColors.brand.lime, color: floowColors.brand.ink },
  danger: { backgroundColor: alpha('#C93A2B', isDark(theme) ? 0.24 : 0.1), color: isDark(theme) ? '#FFB4AB' : '#B42318' },
  plain: { color: theme.palette.text.primary, boxShadow: `inset 0 0 0 1.5px ${alpha(theme.palette.text.primary, 0.18)}` },
});
export const Choice = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$look' })<{ $look: AskChoice['look'] }>(({ theme, $look }) => ({
  width: '100%',
  minHeight: rem(58),
  padding: `${rem(8)} ${rem(20)}`,
  borderRadius: rem(18),
  fontFamily: 'inherit',
  fontSize: rem(17.5),
  fontWeight: Bold._700,
  letterSpacing: '-0.01em',
  ...look(theme)[$look],
  '&:hover': { filter: isDark(theme) ? 'brightness(1.12)' : 'brightness(.96)' },
  '&.Mui-disabled': { opacity: 0.55 },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 3 },
}));
