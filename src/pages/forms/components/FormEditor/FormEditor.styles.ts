import { Box, ButtonBase, InputBase, alpha, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const muted = (theme: Theme) => (isDark(theme) ? '#AEB4BA' : '#5A6165');
const red = (theme: Theme) => (isDark(theme) ? '#FF9A8F' : '#B42318');
const line = (theme: Theme) => alpha(theme.palette.text.primary, 0.12);
const focus = (theme: Theme, offset = 2) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: offset } });

export const Lead = styled('p')(({ theme }) => ({ margin: `0 0 ${rem(16)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.5, fontWeight: Bold._600 }));

export const SaveButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(50),
  padding: `0 ${rem(26)}`,
  borderRadius: rem(16),
  backgroundColor: LIME,
  color: INK,
  fontFamily: 'inherit',
  fontSize: rem(17),
  fontWeight: Bold._700,
  '&:hover': { filter: 'brightness(1.05)' },
  '&.Mui-disabled': { opacity: 0.5 },
  ...focus(theme),
}));

export const Title = styled(InputBase)(({ theme }) => ({
  width: '100%',
  marginTop: rem(22),
  fontFamily: 'inherit',
  color: theme.palette.text.primary,
  '& textarea': { padding: `${rem(4)} ${rem(8)}`, marginLeft: rem(-8), borderRadius: rem(10), fontSize: rem(34), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  '& textarea::placeholder': { color: muted(theme), opacity: 0.8 },
  '& textarea:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.04) },
  '&.Mui-focused textarea': { backgroundColor: alpha(theme.palette.text.primary, 0.04), boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
  '&.about': { marginTop: rem(4) },
  '&.about textarea': { fontSize: rem(17), lineHeight: 1.4, fontWeight: Bold._600, letterSpacing: 0, color: muted(theme) },
  [theme.breakpoints.down('sm')]: { marginTop: rem(14), '& textarea': { fontSize: rem(27) } },
}));

export const Wrong = styled('p')(({ theme }) => ({ margin: `${rem(8)} 0 0`, color: red(theme), fontSize: rem(15.5), lineHeight: 1.4, fontWeight: Bold._700 }));

export const List = styled('ol')({ listStyle: 'none', margin: `${rem(18)} 0 0`, padding: 0 });

export const Item = styled('li', { shouldForwardProp: (p) => !String(p).startsWith('$') })<{ $open: boolean; $dragging: boolean; $wrong: boolean }>(({ theme, $open, $dragging, $wrong }) => ({
  position: 'relative',
  borderTop: `1px solid ${line(theme)}`,
  ...($open && {
    margin: `${rem(8)} ${rem(-16)}`,
    borderTop: 0,
    borderRadius: rem(20),
    backgroundColor: isDark(theme) ? 'rgba(255,255,255,.05)' : '#F4F6F1',
    boxShadow: $wrong ? `inset 0 0 0 2px ${red(theme)}` : undefined,
    '& + li': { borderTop: 0 },
  }),
  ...($dragging && { zIndex: 5, borderRadius: rem(16), backgroundColor: theme.palette.colors.white, boxShadow: '0 20px 40px -16px rgba(20,23,28,.45)' }),
  [theme.breakpoints.down('sm')]: $open ? { margin: `${rem(8)} ${rem(-10)}` } : {},
}));

export const Row = styled(Box)({ display: 'flex', alignItems: 'center' });

export const Grip = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(44),
  minHeight: rem(64),
  marginLeft: rem(-14),
  borderRadius: rem(12),
  color: muted(theme),
  cursor: 'grab',
  touchAction: 'none',
  ...focus(theme, -2),
}));

export const Open = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  flex: 1,
  minWidth: 0,
  minHeight: rem(68),
  gap: rem(14),
  padding: `${rem(12)} 0`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  textAlign: 'left',
  borderRadius: rem(12),
  '&:hover b': { textDecoration: 'underline', textUnderlineOffset: rem(3) },
  '& > .words': { flex: 1, minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(17.5), lineHeight: 1.3, fontWeight: Bold._700, letterSpacing: '-0.015em', overflowWrap: 'anywhere' },
  '& b.heading': { fontSize: rem(21), letterSpacing: '-0.03em' },
  '& b em': { color: red(theme), fontStyle: 'normal' },
  '& small': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(15), lineHeight: 1.35, fontWeight: Bold._600 },
  '& small.wrong': { color: red(theme) },
  ...focus(theme),
}));

export const Chip = styled('span', { shouldForwardProp: (p) => p !== '$office' })<{ $office: boolean }>(({ theme, $office }) => ({
  flex: 'none',
  padding: `${rem(5)} ${rem(12)}`,
  borderRadius: rem(20),
  backgroundColor: $office ? (isDark(theme) ? LIME : INK) : isDark(theme) ? 'rgba(163,230,53,.16)' : '#EAF7D3',
  color: $office ? (isDark(theme) ? INK : floowColors.white) : isDark(theme) ? '#D9F99D' : '#33500F',
  fontSize: rem(14),
  lineHeight: 1.3,
  fontWeight: Bold._700,
  whiteSpace: 'nowrap',
  [theme.breakpoints.down('sm')]: { display: 'none' },
}));

export const Edit = styled(Box)(({ theme }) => ({
  padding: rem(20),
  '& fieldset': { margin: `${rem(20)} 0 0`, padding: 0, border: 0, minWidth: 0 },
  '& legend': { padding: 0, marginBottom: rem(9), color: theme.palette.text.primary, fontSize: rem(16), fontWeight: Bold._700 },
  '& .options': { display: 'flex', flexWrap: 'wrap', gap: rem(8) },
  '& .end': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: rem(8), marginTop: rem(22) },
  '& .end .space': { flex: 1 },
  [theme.breakpoints.down('sm')]: { padding: rem(16) },
}));

export const Field = styled(InputBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(54),
  padding: `${rem(8)} ${rem(16)}`,
  borderRadius: rem(14),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(18),
  lineHeight: 1.35,
  fontWeight: Bold._700,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  '&.Mui-focused': { boxShadow: `inset 0 0 0 2px ${brandFocusColor(theme)}` },
  '&.small': { minHeight: rem(48), marginTop: rem(8), fontSize: rem(16), fontWeight: Bold._600 },
  '& textarea::placeholder, & input::placeholder': { color: muted(theme), opacity: 1, fontWeight: Bold._600 },
}));

export const Pill = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$on' })<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(17)}`,
  gap: rem(6),
  borderRadius: rem(23),
  backgroundColor: $on ? (isDark(theme) ? LIME : INK) : theme.palette.colors.white,
  color: $on ? (isDark(theme) ? INK : floowColors.white) : theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  boxShadow: $on ? undefined : `inset 0 0 0 1px ${line(theme)}`,
  ...focus(theme),
}));

export const Choice = styled(Box)({ display: 'flex', alignItems: 'center', gap: rem(4), marginBottom: rem(8), maxWidth: rem(420) });

export const Quiet = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(12)}`,
  gap: rem(6),
  borderRadius: rem(12),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.06) },
  '&.danger': { color: red(theme) },
  '&.icon': { width: rem(46), padding: 0 },
  '&.Mui-disabled': { opacity: 0.35 },
  ...focus(theme),
}));

export const Adders = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: rem(10),
  marginTop: rem(18),
  '& button': { minHeight: rem(56), padding: `0 ${rem(20)}`, gap: rem(8), borderRadius: rem(18), border: `2px dashed ${alpha(theme.palette.text.primary, 0.28)}`, color: theme.palette.text.primary, fontFamily: 'inherit', fontSize: rem(16.5), fontWeight: Bold._700 },
  '& button:hover': { borderColor: theme.palette.text.primary },
  '& button:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
  '& button.main': { flex: '1 1 100%', borderStyle: 'solid', borderColor: 'transparent', backgroundColor: isDark(theme) ? LIME : INK, color: isDark(theme) ? INK : floowColors.white },
}));
