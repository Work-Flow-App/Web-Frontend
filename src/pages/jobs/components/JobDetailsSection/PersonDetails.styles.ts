import { alpha, styled, type Theme } from '@mui/material/styles';
import { Box, ButtonBase } from '@mui/material';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor, brandInverse } from '../../../../theme/brandSurfaces';
import { floowColors } from '../../../../theme/colors';
import { muted } from '../JobOverview/JobOverview.styles';

const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const green = (theme: Theme) => (isDark(theme) ? floowColors.brand.lime : floowColors.brand.limeText);
const line = (theme: Theme, strength = 0.12) => alpha(theme.palette.text.primary, strength);
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });

export const Card = styled('section', { shouldForwardProp: (p) => p !== '$empty' })<{ $empty?: boolean }>(({ theme, $empty }) => ({
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(18),
  padding: rem(18),
  borderRadius: rem(20),
  border: `1px ${$empty ? 'dashed' : 'solid'} ${line(theme, $empty ? 0.3 : 0.12)}`,
  backgroundColor: isDark(theme) ? theme.palette.colors.white : theme.palette.background.default,
  [theme.breakpoints.down('sm')]: { padding: rem(14), gap: rem(14) },
}));

export const Head = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(8),
  '& > div:first-of-type': { flex: 1, minWidth: 0, paddingLeft: rem(6) },
  // The buttons get a line of their own on a phone
  [theme.breakpoints.down('sm')]: { flexWrap: 'wrap' },
}));

export const Avatar = styled('span', { shouldForwardProp: (p) => p !== '$empty' })<{ $empty?: boolean }>(({ theme, $empty }) => ({
  ...brandInverse(theme),
  ...(!isDark(theme) && { color: floowColors.white }),
  ...($empty && { backgroundColor: line(theme, 0.07), color: muted(theme) }),
  flex: 'none',
  width: rem(48),
  height: rem(48),
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  fontSize: rem(16),
  fontWeight: Bold._700,
}));

export const Name = styled('h3')({
  '&&&': { margin: 0, fontSize: rem(19), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.018em', overflowWrap: 'anywhere' },
});

export const Role = styled('div')(({ theme }) => ({ color: muted(theme), fontSize: rem(14.5), lineHeight: 1.4, fontWeight: Bold._500 }));

export const Actions = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  gap: rem(8),
  [theme.breakpoints.down('sm')]: { order: 3, flexBasis: '100%', marginTop: rem(8), '& > *': { flex: '1 1 auto' } },
}));

export const Action = styled('a', { shouldForwardProp: (p) => p !== '$main' })<{ $main?: boolean }>(({ theme, $main }) => ({
  minHeight: rem(44),
  padding: `0 ${rem(14)}`,
  boxSizing: 'border-box',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(7),
  borderRadius: rem(12),
  ...($main ? { ...brandInverse(theme), ...(!isDark(theme) && { color: floowColors.white }) } : { color: theme.palette.text.primary }),
  boxShadow: $main ? 'none' : `0 0 0 1px ${line(theme, 0.14)}`,
  fontSize: rem(14.5),
  fontWeight: Bold._600,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  // Beside the name there's only room for the icon; on a phone the buttons have their own line
  '& > span': { display: 'none' },
  [theme.breakpoints.down('sm')]: { '& > span': { display: 'inline' } },
  transition: 'box-shadow .14s, opacity .14s',
  '&:hover': $main ? { opacity: 0.88 } : { boxShadow: `0 0 0 1px ${line(theme, 0.34)}` },
  '& svg': { fontSize: rem(19) },
  ...focus(theme),
}));

export const More = styled(ButtonBase)(({ theme }) => ({
  flex: 'none',
  width: rem(40),
  height: rem(44),
  marginRight: rem(-6),
  borderRadius: rem(12),
  color: muted(theme),
  '&:hover': { color: theme.palette.text.primary, backgroundColor: line(theme, 0.06) },
  ...focus(theme),
}));

/** Boxes of one size, so what's there and what's missing line up */
export const Contacts = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gridAutoFlow: 'dense', gap: rem(8) });

export const Contact = styled(Box, { shouldForwardProp: (p) => p !== '$long' })<{ $long: boolean }>(({ theme, $long }) => ({
  gridColumn: $long ? '1 / -1' : undefined,
  minWidth: 0,
  minHeight: rem(50),
  display: 'flex',
  alignItems: 'center',
  paddingRight: rem(5),
  borderRadius: rem(13),
  backgroundColor: line(theme, isDark(theme) ? 0.07 : 0.045),
  '& > :last-child': { flex: 'none' },
  // A number or email needs the whole line on a phone
  [theme.breakpoints.down('sm')]: { gridColumn: '1 / -1' },
}));

export const ContactValue = styled(ButtonBase)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  minHeight: rem(50),
  padding: `${rem(7)} ${rem(2)} ${rem(7)} ${rem(14)}`,
  gap: rem(10),
  justifyContent: 'flex-start',
  borderRadius: rem(13),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  textAlign: 'left',
  overflowWrap: 'anywhere',
  '& svg': { flex: 'none', fontSize: rem(19), color: muted(theme) },
  ...focus(theme),
}));

export const AddContact = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(50),
  padding: `0 ${rem(12)}`,
  gap: rem(8),
  justifyContent: 'flex-start',
  borderRadius: rem(13),
  border: `1px dashed ${line(theme, 0.3)}`,
  color: muted(theme),
  fontFamily: 'inherit',
  fontSize: rem(15),
  fontWeight: Bold._600,
  textAlign: 'left',
  transition: 'border-color .14s, color .14s, background-color .14s',
  '& svg': { fontSize: rem(20), color: green(theme) },
  '&:hover': { borderColor: green(theme), color: theme.palette.text.primary, backgroundColor: alpha(floowColors.brand.lime, 0.1) },
  ...focus(theme),
}));
