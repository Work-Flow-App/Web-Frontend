import { styled, Box } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { rem } from '../Typography/utility';
import type { SearchSize } from './Search.types';

interface SearchContainerProps {
  width?: string | number;
  $size?: SearchSize;
}

const sizeWidths: Record<SearchSize, string> = {
  small: rem(240),
  medium: rem(300),
  large: rem(360),
};

export const SearchContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'width' && prop !== '$size',
})<SearchContainerProps>(({ theme, width, $size }) => ({
  width: width || ($size ? sizeWidths[$size] : rem(300)),
  maxWidth: '100%',
  [theme.breakpoints.down('sm')]: { width: '100%' },
}));

export const SearchIcon = styled(SearchRoundedIcon)(({ theme }) => ({ marginRight: rem(4), fontSize: rem(20), color: theme.palette.colors.grey_500 }));
