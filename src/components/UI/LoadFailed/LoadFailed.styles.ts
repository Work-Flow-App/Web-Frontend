import { styled } from '@mui/material';
import { rem } from '../Typography/utility';
import { muted } from '../../../theme/styleHelpers';

export const Box = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: rem(6),
  padding: `${rem(40)} ${rem(20)}`,
  textAlign: 'center',
  color: theme.palette.text.primary,
  '& strong': { fontSize: rem(18), fontWeight: 700, letterSpacing: '-0.02em' },
  '& span': { fontSize: rem(16), color: muted(theme) },
  '& button': { marginTop: rem(12) },
}));
