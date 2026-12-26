import { alpha, styled } from '@mui/material/styles';
import { Box, ButtonBase } from '@mui/material';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../theme/brandSurfaces';
import { muted } from '../JobOverview/JobOverview.styles';

export const Note = styled(Box)(({ theme }) => ({
  padding: `${rem(14)} 0`,
  '& + *': { borderTop: `1px solid ${theme.palette.divider}` },
}));

export const NoteText = styled(Box)({
  fontSize: rem(15.5),
  lineHeight: 1.5,
  overflowWrap: 'anywhere',
  '& > :first-of-type': { marginTop: 0 },
  '& > :last-child': { marginBottom: 0 },
});

export const FileRow = styled(Note)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  '& > div': { flex: 1, minWidth: 0 },
  [theme.breakpoints.down('sm')]: { flexWrap: 'wrap' },
}));

export const FileName = styled('div')({ fontSize: rem(15.5), lineHeight: 1.4, fontWeight: Bold._600, overflowWrap: 'anywhere' });

export const FileTools = styled('span')({ display: 'inline-flex', gap: rem(6) });

export const NoteForm = styled('form')({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(12), '& > button': { justifySelf: 'start' } });

export const DropArea = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$over' })<{ $over: boolean }>(({ theme, $over }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: rem(12),
  width: '100%',
  minHeight: rem(68),
  padding: `${rem(12)} ${rem(18)}`,
  borderRadius: rem(16),
  border: `1.5px dashed ${alpha(theme.palette.text.primary, $over ? 0.6 : 0.24)}`,
  backgroundColor: $over ? alpha(theme.palette.text.primary, 0.05) : 'transparent',
  color: theme.palette.text.primary,
  fontFamily: 'inherit',
  fontSize: rem(15.5),
  fontWeight: Bold._600,
  textAlign: 'left',
  '& small': { display: 'block', color: muted(theme), fontSize: rem(14), fontWeight: Bold._500 },
  '&:hover': { borderColor: alpha(theme.palette.text.primary, 0.45) },
  '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: 2 },
}));
