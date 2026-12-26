import { styled, type Theme } from '@mui/material/styles';
import { rem } from '../../../../components/UI/Typography/utility';

export { FormContainer } from '../InviteWorkerForm/InviteWorkerForm.styles';

/** Softer than the main words, but easy to read */
const quiet = (theme: Theme) => (theme.palette.mode === 'dark' ? '#AEB4BA' : '#5A6165');

export const Who = styled('p')(({ theme }) => ({ margin: 0, color: quiet(theme), fontSize: rem(15), lineHeight: 1.5 }));

export const Notes = styled('ul')(({ theme }) => ({
  margin: 0,
  paddingLeft: rem(18),
  display: 'grid',
  gap: rem(6),
  color: quiet(theme),
  fontSize: rem(14),
  lineHeight: 1.5,
}));
