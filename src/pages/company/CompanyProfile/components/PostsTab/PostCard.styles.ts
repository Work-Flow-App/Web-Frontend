import { Box, Typography, styled } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';
import { formattedText } from '../../../../../theme/formattedText';

export const Card = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.colors?.white || theme.palette.background.paper,
  borderRadius: rem(12),
  border: `${rem(1)} solid ${theme.palette.colors?.grey_200 || theme.palette.grey[200]}`,
  padding: rem(20),
  display: 'flex',
  flexDirection: 'column',
  gap: rem(12),
  [theme.breakpoints.down('sm')]: {
    padding: rem(14),
    borderRadius: rem(8),
    gap: rem(10),
  },
}));

export const CardHeader = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: rem(12),
}));

export const HeaderLeft = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minWidth: 0,
}));

export const Avatar = styled(Box)(({ theme }) => ({
  width: rem(44),
  height: rem(44),
  minWidth: rem(44),
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  fontSize: rem(15),
  fontWeight: 700,
  [theme.breakpoints.down('sm')]: {
    width: rem(36),
    height: rem(36),
    minWidth: rem(36),
    fontSize: rem(13),
  },
}));

export const AuthorBlock = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(2),
  minWidth: 0,
}));

export const AuthorName = styled(Typography)(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: 600,
  color: theme.palette.colors?.grey_900 || theme.palette.text.primary,
  [theme.breakpoints.down('sm')]: {
    fontSize: rem(13),
  },
}));

export const AuthorMeta = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(6),
  fontSize: rem(12),
  color: theme.palette.colors?.grey_500 || theme.palette.text.secondary,
  '& svg': {
    fontSize: rem(13),
  },
  [theme.breakpoints.down('sm')]: {
    fontSize: rem(11),
    flexWrap: 'wrap',
  },
}));

export const MetaDot = styled('span')(({ theme }) => ({
  width: rem(3),
  height: rem(3),
  borderRadius: '50%',
  backgroundColor: theme.palette.colors?.grey_400 || theme.palette.text.secondary,
  display: 'inline-block',
}));

export const HeaderActions = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(4),
  flexShrink: 0,
}));

export const KebabButton = styled('button')(({ theme }) => ({
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: rem(6),
  borderRadius: rem(6),
  color: theme.palette.colors?.grey_400 || theme.palette.text.secondary,
  display: 'flex',
  '&:hover': {
    backgroundColor: theme.palette.colors?.grey_100 || theme.palette.grey[100],
  },
}));

export const PostContent = styled('div')(({ theme }) => ({
  fontSize: rem(14),
  color: theme.palette.colors?.grey_900 || theme.palette.text.primary,
  lineHeight: rem(22),
  wordBreak: 'break-word',
  [theme.breakpoints.down('sm')]: {
    fontSize: rem(13),
    lineHeight: rem(20),
  },
  ...formattedText(theme),
}));
