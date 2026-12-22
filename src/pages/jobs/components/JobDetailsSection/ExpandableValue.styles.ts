import { styled } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';

export const Wrapper = styled('div')({ minWidth: 0 });

/** Shows the first three lines until expanded */
export const clampSx = { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' } as const;

export const Toggle = styled(ButtonBase)({
  marginTop: rem(4),
  padding: `${rem(6)} 0`,
  fontFamily: 'inherit',
  fontSize: rem(13),
  fontWeight: 700,
  textDecoration: 'underline',
  textUnderlineOffset: rem(3),
});
