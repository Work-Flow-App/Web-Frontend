import { alpha, styled } from '@mui/material/styles';
import { Box, Paper, Popper, Typography } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';

// Sized to the search box, so the list below lines up with it
export const SearchAnchor = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'inline-flex',
  [theme.breakpoints.down('sm')]: {
    flex: 1,
  },
}));

export const SuggestionPopper = styled(Popper)(({ theme }) => ({
  zIndex: theme.zIndex.modal,
}));

export const SuggestionList = styled(Paper)(({ theme }) => ({
  marginTop: rem(4),
  minWidth: rem(280),
  maxWidth: rem(420),
  maxHeight: rem(360),
  overflowY: 'auto',
  padding: `${rem(4)} 0`,
  borderRadius: rem(8),
  boxShadow: theme.shadows[4],
}));

export const SuggestionItem = styled(Box, {
  shouldForwardProp: (prop) => prop !== '$active',
})<{ $active: boolean }>(({ theme, $active }) => ({
  display: 'flex',
  alignItems: 'baseline',
  gap: rem(10),
  padding: `${rem(8)} ${rem(14)}`,
  cursor: 'pointer',
  background: $active ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
}));

export const SuggestionId = styled(Typography)(({ theme }) => ({
  minWidth: rem(40),
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
  fontVariantNumeric: 'tabular-nums',
})) as typeof Typography;

export const SuggestionText = styled(Box)({
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
});

export const SuggestionName = styled(Typography)({
  fontSize: rem(14),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}) as typeof Typography;

export const SuggestionMeta = styled(Typography)(({ theme }) => ({
  fontSize: rem(12),
  color: theme.palette.text.secondary,
})) as typeof Typography;

export const NoSuggestions = styled(Typography)(({ theme }) => ({
  padding: `${rem(10)} ${rem(14)}`,
  fontSize: rem(13),
  color: theme.palette.text.secondary,
})) as typeof Typography;
