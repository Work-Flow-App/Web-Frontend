import { styled } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';

export const List = styled('div')({ padding: `${rem(8)} ${rem(8)} ${rem(10)}` });

export const Placeholder = styled('div')({ padding: rem(12) });

export const ErrorText = styled('p')(({ theme }) => ({ margin: 0, padding: rem(12), color: theme.palette.error.main }));

export const AllClear = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: rem(12),
  color: theme.palette.text.secondary,
  '& svg': { color: theme.palette.success.main },
}));

export const Item = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  padding: rem(12),
  borderRadius: rem(10),
  textAlign: 'left',
  '&:hover': { backgroundColor: theme.palette.action.hover },
  '& > svg': { color: theme.palette.text.disabled },
}));

export const Dot = styled('span', { shouldForwardProp: (p) => p !== '$color' })<{ $color: string }>(({ $color }) => ({
  width: rem(8),
  height: rem(8),
  borderRadius: '50%',
  backgroundColor: $color,
  flexShrink: 0,
}));

export const ItemText = styled('span')({ flex: 1, minWidth: 0 });

export const ItemTitle = styled('span')({ display: 'block', fontWeight: 700, fontSize: rem(14), lineHeight: 1.4 });

export const ItemDetail = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.secondary,
  fontSize: rem(13),
}));
