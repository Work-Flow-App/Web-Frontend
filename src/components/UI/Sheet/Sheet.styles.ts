import { Box, ButtonBase, InputBase, alpha, keyframes, styled } from '@mui/material';
import { Bold, rem } from '../Typography/utility';
import { floowColors } from '../../../theme/colors';
import { calm, danger, hide$, isDark, muted, soft } from '../../../theme/styleHelpers';
import type { Theme } from '@mui/material/styles';
import { brandFocusColor } from '../../../theme/brandSurfaces';

const { lime: LIME, ink: INK } = floowColors.brand;

/** The showroom stays dark in both modes */
const SHOWROOM = 'radial-gradient(90% 130% at 50% -30%, #3A424B 0, #1B2026 46%, #111418 100%)';

const ON_DARK_MUTED = '#A9B4BC';

const line = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.2 : 0.1);

const lift = (theme: Theme) => (isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 0 0 1px rgba(20,23,28,.05), 0 26px 44px -36px rgba(20,23,28,.5)');

const focus = (theme: Theme, offset = 2) => ({ '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: offset } });

const limeFocus = { '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } };

const wait = keyframes`50% { opacity: .45; }`;

export const Bar = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: rem(10),
  marginBottom: rem(18),
  '& .title': { flex: `1 1 ${rem(180)}`, minWidth: 0 },
  '& h1': { margin: 0, color: theme.palette.text.primary, fontSize: rem(42), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& p': { margin: `${rem(8)} 0 0`, color: muted(theme), fontSize: rem(17), lineHeight: 1.4, fontWeight: Bold._600 },
  [theme.breakpoints.down('md')]: { '& h1': { fontSize: rem(38) } },
  [theme.breakpoints.down('sm')]: { marginBottom: rem(14), '& .title': { flexBasis: rem(120) }, '& h1': { fontSize: rem(32) }, '& p': { display: 'none' } },
}));

export const Search = styled(InputBase)(({ theme }) => ({
  flex: '0 1 auto',
  width: rem(250),
  minHeight: rem(50),
  padding: `0 ${rem(16)}`,
  gap: rem(9),
  borderRadius: rem(16),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._600,
  '& input': { padding: 0 },
  '& input::placeholder': { color: muted(theme), opacity: 1 },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
  [theme.breakpoints.down('lg')]: { order: 3, flex: '1 0 100%', width: '100%' },
}));

type Look = 'ink' | 'lime' | 'plain' | 'glass';

export const Action = styled(ButtonBase, hide$)<{ $look?: Look }>(({ theme, $look = 'plain' }) => ({
  flex: 'none',
  minHeight: rem(50),
  gap: rem(9),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(16),
  fontFamily: 'inherit',
  fontSize: rem(16.5),
  fontWeight: Bold._700,
  whiteSpace: 'nowrap',
  ...{
    ink: { backgroundColor: isDark(theme) ? '#F1F3EE' : INK, color: isDark(theme) ? INK : floowColors.white },
    lime: { backgroundColor: LIME, color: INK },
    plain: { backgroundColor: theme.palette.colors.white, color: theme.palette.text.primary, boxShadow: `inset 0 0 0 1px ${line(theme)}` },
    glass: { backgroundColor: 'rgba(255,255,255,.1)', color: floowColors.white, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.1)' },
  }[$look],
  '&:hover': { filter: 'brightness(1.07)' },
  '&.Mui-disabled': { opacity: 0.5 },
  '&.round': { width: rem(50), padding: 0, borderRadius: '50%' },
  ...($look === 'glass' ? limeFocus : focus(theme)),
}));

export const Shelf = styled('section')(({ theme }) => ({
  padding: rem(30),
  borderRadius: rem(32),
  background: SHOWROOM,
  color: floowColors.white,
  boxShadow: isDark(theme) ? `0 0 0 1px ${line(theme)}` : '0 40px 60px -40px rgba(20,23,28,.8)',
  '& header': { display: 'flex', alignItems: 'center', gap: rem(14), marginBottom: rem(22) },
  '& h2': { margin: 0, fontSize: rem(30), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.04em' },
  '& header p': { margin: `${rem(3)} 0 0`, color: ON_DARK_MUTED, fontSize: rem(16), fontWeight: Bold._600 },
  '& header b': { marginLeft: 'auto', color: LIME, fontSize: rem(46), lineHeight: 1, fontWeight: Bold._500, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums' },
  '& .none': { margin: 0, padding: `${rem(22)} ${rem(6)}`, color: ON_DARK_MUTED, fontSize: rem(17), lineHeight: 1.5, fontWeight: Bold._600 },
  [theme.breakpoints.down('sm')]: { padding: `${rem(22)} ${rem(10)} ${rem(24)}`, borderRadius: rem(28), '& header': { display: 'none' } },
}));

export const Quiet = styled(Box)(({ theme }) => ({
  gridColumn: '1 / -1',
  padding: `${rem(28)} ${rem(26)}`,
  borderRadius: rem(28),
  backgroundColor: soft(theme),
  color: muted(theme),
  fontSize: rem(17),
  lineHeight: 1.5,
  fontWeight: Bold._600,
  '&.busy': { minHeight: rem(140), animation: `${wait} 1.4s ease-in-out infinite` },
  '& b': { display: 'block', marginBottom: rem(4), color: theme.palette.text.primary, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > button': { marginTop: rem(16) },
  ...calm,
}));

export const Foot = styled(Box)({ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: rem(8), marginTop: rem(26) });

export const TextButton = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(46),
  padding: `0 ${rem(12)}`,
  borderRadius: rem(12),
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._700,
  textDecoration: 'underline',
  textUnderlineOffset: rem(4),
  '&.Mui-disabled': { opacity: 0.5 },
  ...focus(theme),
}));

export const sheetPaper = (width: number) => (theme: Theme) => ({
  width: '100%',
  maxWidth: rem(width),
  margin: rem(16),
  borderRadius: rem(32),
  backgroundColor: theme.palette.colors.white,
  backgroundImage: 'none',
  color: theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: { width: '100%', maxWidth: '100%', maxHeight: '92dvh', margin: 0, borderRadius: `${rem(32)} ${rem(32)} 0 0` },
});

export const sheetContainer = (theme: Theme) => ({ [theme.breakpoints.down('sm')]: { alignItems: 'flex-end' } });

export const sheetBackdrop = { backgroundColor: 'rgba(17,20,24,.55)', backdropFilter: 'blur(6px)' };

export const Inside = styled(Box)(({ theme }) => ({ padding: rem(30), overflowY: 'auto', [theme.breakpoints.down('sm')]: { padding: `${rem(24)} ${rem(18)} ${rem(26)}` } }));

export const SheetHead = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(18),
  marginBottom: rem(20),
  '& h2': { margin: 0, flex: 1, minWidth: 0, fontSize: rem(29), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& p': { margin: `${rem(6)} 0 0`, color: muted(theme), fontSize: rem(16.5), lineHeight: 1.35, fontWeight: Bold._600, letterSpacing: 0 },
  '& p.late': { color: danger(theme) },
  [theme.breakpoints.down('sm')]: { '& h2': { fontSize: rem(24.5) } },
}));

export const Label = styled('b')({ display: 'block', margin: `${rem(22)} ${rem(2)} ${rem(10)}`, fontSize: rem(16.5), fontWeight: Bold._700 });

export const Field = styled('label')(({ theme }) => ({
  display: 'block',
  marginBottom: rem(18),
  '& > span': { display: 'block', marginBottom: rem(8), fontSize: rem(16), fontWeight: Bold._700 },
  '& em': { display: 'block', marginTop: rem(7), color: danger(theme), fontSize: rem(15.5), lineHeight: 1.35, fontStyle: 'normal', fontWeight: Bold._700 },
}));

export const TextBox = styled(InputBase)(({ theme }) => ({
  width: '100%',
  minHeight: rem(56),
  padding: `${rem(8)} ${rem(17)}`,
  borderRadius: rem(18),
  backgroundColor: soft(theme),
  color: theme.palette.text.primary,
  boxShadow: `inset 0 0 0 1px ${line(theme)}`,
  fontFamily: 'inherit',
  fontSize: rem(18),
  fontWeight: Bold._600,
  colorScheme: isDark(theme) ? 'dark' : 'light',
  '& input, & textarea': { padding: 0, lineHeight: 1.4 },
  '& .before': { marginRight: rem(4), color: muted(theme) },
  '&.Mui-error': { boxShadow: `inset 0 0 0 2px ${danger(theme)}` },
  '&.Mui-focused': { boxShadow: `0 0 0 2px ${brandFocusColor(theme)}` },
}));

export const Save = styled(Box)(({ theme }) => ({ display: 'flex', gap: rem(10), marginTop: rem(18), '& > :first-of-type': { flex: 1.4 }, '& > button': { flex: 1, minHeight: rem(62), borderRadius: rem(21), fontSize: rem(17.5), whiteSpace: 'normal' }, [theme.breakpoints.down('sm')]: { flexDirection: 'column', '& > button': { flex: 'none' } } }));

export const Card = styled('section')(({ theme }) => ({
  minWidth: 0,
  padding: `${rem(26)} ${rem(28)}`,
  borderRadius: rem(28),
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  boxShadow: lift(theme),
  '& h2': { margin: `0 0 ${rem(8)}`, fontSize: rem(23), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.035em' },
  '& > p': { margin: `0 0 ${rem(10)}`, color: muted(theme), fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._600, overflowWrap: 'anywhere', whiteSpace: 'pre-line' },
  '& ol, & dl': { listStyle: 'none', margin: 0, padding: 0 },
  '& li, & dl > div': { display: 'flex', alignItems: 'center', gap: rem(14), minHeight: rem(56), padding: `${rem(10)} 0`, borderBottom: `1px solid ${line(theme)}` },
  '& li:last-of-type, & dl > div:last-of-type': { borderBottom: 0 },
  '& li > span:nth-of-type(2)': { flex: 1, minWidth: 0 },
  '& li b': { display: 'block', fontSize: rem(17), lineHeight: 1.25, fontWeight: Bold._700, overflowWrap: 'anywhere' },
  '& li small': { display: 'block', marginTop: rem(2), color: muted(theme), fontSize: rem(15.5), lineHeight: 1.35, fontWeight: Bold._600, overflowWrap: 'anywhere' },
  '& li > em': { flex: 'none', fontSize: rem(16), fontStyle: 'normal', fontWeight: Bold._700, fontVariantNumeric: 'tabular-nums' },
  '& dt': { flex: 1, color: muted(theme), fontSize: rem(16.5), fontWeight: Bold._600 },
  '& dd': { margin: 0, fontSize: rem(16.5), fontWeight: Bold._700, textAlign: 'right', overflowWrap: 'anywhere', minWidth: 0 },
  [theme.breakpoints.down('sm')]: { padding: rem(20) },
}));

export const Hint = styled('p')({ margin: 0, fontSize: rem(16), lineHeight: 1.45, fontWeight: Bold._600 });
