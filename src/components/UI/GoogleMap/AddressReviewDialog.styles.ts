import { alpha, styled, type Theme } from '@mui/material/styles';
import { Box, ButtonBase, Dialog } from '@mui/material';
import { rem, Bold } from '../Typography/utility';
import { brandFocusColor } from '../../../theme/brandSurfaces';
import { floowColors } from '../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const line = (theme: Theme, strength: number) => alpha(theme.palette.text.primary, strength);

// GoogleMap (and this dialog with it) is often rendered inside the app's own GlobalModal
// wizard (e.g. the Add Job Wizard's location step), which uses a hardcoded z-index of
// 8000 (GlobalModal.styled.tsx) — far above MUI's default theme.zIndex.modal (1300).
// Without this, the dialog opens but renders behind the wizard's own overlay:
// technically visible in the DOM, invisible on screen. 9000 matches this codebase's
// existing "above GlobalModal" convention (see Dropdown's CustomPopper and the
// MobileTimePicker overrides) rather than picking a new number — a job template can mix
// a Dropdown field and an Address field on the same wizard screen, so staying on the
// shared convention avoids a second, narrower stacking collision between the two.
// Below `sm` it becomes a sheet at the bottom of the screen, same as GlobalModal.
export const StyledDialog = styled(Dialog)(({ theme }) => ({
  zIndex: 9000,
  '& .MuiDialog-paper': {
    maxWidth: rem(500),
    borderRadius: rem(24),
    backgroundColor: theme.palette.background.default,
    backgroundImage: 'none',
    boxShadow: `0 0 0 1px ${line(theme, isDark(theme) ? 0.14 : 0.05)}, 0 40px 90px -30px rgba(20,23,28,.55)`,
    overflow: 'hidden',

    [theme.breakpoints.down('sm')]: {
      position: 'fixed',
      bottom: 0,
      margin: 0,
      width: '100%',
      maxWidth: '100%',
      maxHeight: '92dvh',
      borderRadius: `${rem(24)} ${rem(24)} 0 0`,
    },
  },
}));

export const Form = styled('form')({ display: 'flex', flexDirection: 'column', minHeight: 0 });

/** The address as it will read, updated while it's being corrected */
export const Summary = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  gap: rem(14),
  padding: `${rem(24)} ${rem(26)}`,
  backgroundColor: isDark(theme) ? '#20252C' : INK,
  color: floowColors.white,
  '& > svg': { flex: 'none', marginTop: rem(1), fontSize: rem(24), color: LIME },
  '& > div': { minWidth: 0 },
  '& p': { margin: 0, color: '#B9C0C6', fontSize: rem(15.5), lineHeight: 1.45, fontWeight: Bold._500, overflowWrap: 'anywhere' },
  '& h2': {
    margin: `${rem(4)} 0 ${rem(3)}`,
    fontSize: rem(25),
    lineHeight: 1.18,
    fontWeight: Bold._700,
    letterSpacing: '-0.028em',
    overflowWrap: 'anywhere',
  },
  [theme.breakpoints.down('sm')]: { padding: rem(20), '& h2': { fontSize: rem(22) } },
}));

export const Fields = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: rem(16),
  padding: `${rem(24)} ${rem(26)} ${rem(8)}`,
  overflowY: 'auto',
  [theme.breakpoints.down('sm')]: { gap: rem(14), padding: `${rem(20)} ${rem(20)} ${rem(6)}` },
}));

export const Pair = styled(Box)({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(12) });

export const FieldLabel = styled('label')(({ theme }) => ({
  display: 'grid',
  gap: rem(6),
  minWidth: 0,
  color: theme.palette.text.primary,
  fontSize: rem(14.5),
  fontWeight: Bold._600,
}));

export const FieldInput = styled('input')(({ theme }) => ({
  width: '100%',
  height: rem(48),
  boxSizing: 'border-box',
  padding: `0 ${rem(14)}`,
  borderRadius: rem(12),
  border: `1px solid ${line(theme, 0.2)}`,
  backgroundColor: theme.palette.colors.white,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  // Smaller than 16px makes an iPhone zoom in on the box
  fontSize: rem(16),
  fontWeight: Bold._500,
  '&:hover': { borderColor: line(theme, 0.4) },
  '&:focus': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: -1, borderColor: 'transparent' },
}));

export const Note = styled('p')(({ theme }) => ({
  margin: 0,
  padding: `${rem(12)} ${rem(16)}`,
  borderRadius: rem(14),
  backgroundColor: isDark(theme) ? 'rgba(246,197,107,.14)' : '#FDF0D5',
  color: isDark(theme) ? '#F0D6A6' : '#5F3400',
  fontSize: rem(15),
  lineHeight: 1.45,
  fontWeight: Bold._500,
}));

export const Buttons = styled(Box)(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  gap: rem(10),
  padding: `${rem(18)} ${rem(26)} ${rem(26)}`,
  [theme.breakpoints.down('sm')]: { padding: `${rem(16)} ${rem(20)} calc(${rem(20)} + env(safe-area-inset-bottom))` },
}));

export const Back = styled(ButtonBase)(({ theme }) => ({
  minHeight: rem(50),
  padding: `0 ${rem(20)}`,
  borderRadius: rem(14),
  boxShadow: `0 0 0 1px ${line(theme, 0.16)}`,
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: Bold._600,
  whiteSpace: 'nowrap',
  '&:hover': { boxShadow: `0 0 0 1px ${line(theme, 0.36)}` },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));

export const Confirm = styled(Back)({
  flex: 1,
  backgroundColor: LIME,
  color: INK,
  fontWeight: Bold._700,
  boxShadow: 'none',
  '&:hover': { backgroundColor: '#98DB2C', boxShadow: 'none' },
  '&.Mui-disabled': { opacity: 0.45 },
});
