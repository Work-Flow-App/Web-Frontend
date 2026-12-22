import { styled, alpha } from '@mui/material/styles';
import { ButtonBase } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

export const Section = styled('section')(({ theme }) => ({
  marginTop: rem(24),
  padding: rem(16),
  borderRadius: rem(16),
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.mode === 'dark' ? alpha('#fff', 0.03) : theme.palette.action.hover,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
}));

export const Heading = styled('h3')(({ theme }) => ({
  margin: 0,
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
  letterSpacing: rem(0.6),
}));

export const Row = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(12), fontSize: rem(13) });

export const RowLabel = styled('span')(({ theme }) => ({
  width: rem(96),
  flexShrink: 0,
  fontSize: rem(13),
  color: theme.palette.text.secondary,
}));

export const RowValue = styled('span')({ flex: 1, minWidth: 0, fontSize: rem(13), fontWeight: 500, wordBreak: 'break-word' });

export const EditButton = styled(ButtonBase)(({ theme }) => {
  const color = theme.palette.mode === 'dark' ? floowColors.brand.lime : floowColors.brand.limeText;
  return {
    minHeight: rem(32),
    padding: `0 ${rem(8)}`,
    borderRadius: rem(8),
    fontSize: rem(13),
    fontWeight: 600,
    color,
    '&:hover': { backgroundColor: alpha(color, 0.1) },
  };
});
