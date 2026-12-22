import { styled } from '@mui/material/styles';
import { Autocomplete, Popper, Box } from '@mui/material';
import { rem } from '../../Typography/utility';
import type { DropdownSize } from './Dropdown.types';
import { floowColors } from '../../../../theme/colors';

interface StyledDropdownProps {
  dropdownSize?: DropdownSize;
  fullWidth?: boolean;
}

export const AutocompleteWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(3),
  position: 'relative',
  width: '100%',

  '& .MuiInputLabel-root': {
    position: 'static',
    transform: 'none',
    fontSize: rem(11),
    fontWeight: theme.typography.fontWeightMedium,
    color: theme.palette.text.secondary,
    lineHeight: 1.2,
    userSelect: 'none',
    '&.Mui-error': { color: theme.palette.error.main },
  },
}));

export const AutocompleteInnerWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(4),
  position: 'relative',
  width: '100%',
});

export const MuiAutocomplete = styled(Autocomplete, {
  shouldForwardProp: (prop) => prop !== 'dropdownSize' && prop !== 'fullWidth',
})<StyledDropdownProps>(({ theme, dropdownSize, fullWidth }) => {
  const { palette } = theme;

  const getSizeStyles = () => {
    // fullWidth takes priority over dropdownSize
    if (fullWidth) {
      return {
        width: '100%',
      };
    }

    switch (dropdownSize) {
      case 'small':
        return {
          width: rem(426),
          minWidth: rem(426),
        };
      case 'full':
        return {
          width: rem(922),
          minWidth: rem(922),
        };
      case 'medium':
      default:
        return {
          width: 'auto',
          minWidth: rem(200),
        };
    }
  };

  return {
    ...getSizeStyles(),

    '& .MuiInputBase-root': {
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: `0 ${rem(12)}`,
      gap: rem(4),
      height: rem(36),
      background: floowColors.form.input.bg,
      border: `${rem(1)} solid ${floowColors.form.input.border}`,
      borderRadius: rem(8),
      fontSize: rem(13),
      fontWeight: 400,
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease',

      '&:hover': {
        background: theme.palette.colors.grey_100,
        borderColor: palette.primary?.light || floowColors.form.input.borderHover,
      },

      '&.Mui-focused': {
        background: theme.palette.background.paper,
        borderColor: palette.primary?.main || floowColors.form.input.borderFocus,
        boxShadow: `0 0 0 ${rem(2)} ${palette.primary?.main || floowColors.form.input.borderFocus}20`,
        position: 'relative',
        zIndex: 1,
      },

      '&.Mui-disabled': {
        background: floowColors.form.input.bgDisabled,
        borderColor: floowColors.form.input.borderDisabled,
        color: palette.text?.disabled || floowColors.form.input.textDisabled,
        cursor: 'not-allowed',
      },

      '&::before, &::after': {
        display: 'none',
      },

      '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
      },

      '& input': {
        padding: '0 !important',
        fontSize: rem(13),
        fontWeight: 400,
        color: palette.text?.primary || floowColors.black,

        '&::placeholder': {
          color: floowColors.form.input.textDisabled,
          opacity: 1,
        },
      },
    },

    '&.hasError .MuiInputBase-root': {
      borderColor: palette.error?.main || floowColors.error.main,
    },

    '&.withRequiredBorder .MuiInputBase-root': {
      borderColor: palette.warning?.main || floowColors.warning.main,
    },

    '&.hasValue .MuiInputBase-root': {
      background: theme.palette.background.paper,
    },

    // Icon styles
    '& .MuiAutocomplete-endAdornment': {
      right: rem(10),

      '& .MuiAutocomplete-popupIndicator': {
        color: palette.text?.secondary || theme.palette.colors.grey_600,
        padding: rem(4),
      },

      '& .MuiAutocomplete-clearIndicator': {
        color: palette.text?.secondary || theme.palette.colors.grey_600,
        padding: rem(4),
      },
    },

    '&.hideOptionWrapper .MuiAutocomplete-popper': {
      display: 'none',
    },
  };
});

export const CustomPopper = styled(Popper)(({ theme }) => {
  const { palette } = theme;

  return {
    // GlobalModal renders at zIndex 8000 (see GlobalModal.styled.tsx) - without this, a
    // portaled popper (disablePortal={false}) opened from inside a modal falls back to the
    // browser's default stacking order and renders behind the modal, invisible. Keep this
    // below the Snackbar's 9999 so toast notifications always stay on top.
    // !important because MUI's own .MuiAutocomplete-popper default (theme.zIndex.modal, 1300)
    // is inserted after this styled-component's rule and wins the cascade otherwise.
    zIndex: '9000 !important',

    '& .MuiAutocomplete-paper': {
      marginTop: rem(4),
      borderRadius: rem(6),
      boxShadow: `0px 4px 20px ${floowColors.shadow.xl}`,
      border: `${rem(1)} solid ${theme.palette.colors.grey_100}`,
      minWidth: rem(180),
    },

    '& .MuiAutocomplete-listbox': {
      maxHeight: rem(200),
      padding: rem(4),
      overflowY: 'auto',

      '&::-webkit-scrollbar': {
        width: rem(6),
      },

      '&::-webkit-scrollbar-track': {
        background: floowColors.scrollbar.track,
        borderRadius: rem(10),
      },

      '&::-webkit-scrollbar-thumb': {
        background: theme.palette.colors.grey_500,
        borderRadius: rem(10),

        '&:hover': {
          background: theme.palette.colors.grey_600,
        },
      },
    },

    '& .MuiAutocomplete-option': {
      padding: `${rem(8)} ${rem(14)}`,
      fontSize: rem(13),
      fontWeight: 400,
      transition: 'all 0.15s ease-in-out',
      borderRadius: rem(4),
      margin: `${rem(2)} ${rem(4)}`,

      '&:hover': {
        background: `${palette.primary?.main || floowColors.blue.dark}10`,
      },

      '&[aria-selected="true"]': {
        background: `${palette.primary?.main || floowColors.blue.dark}20`,
        fontWeight: 500,

        '&:hover': {
          background: `${palette.primary?.main || floowColors.blue.dark}30`,
        },
      },

      '&.Mui-disabled': {
        color: palette.text?.disabled || floowColors.form.input.textDisabled,
        opacity: 0.5,
      },
    },

    '& .MuiAutocomplete-noOptions': {
      padding: `${rem(10)} ${rem(14)}`,
      fontSize: rem(13),
      color: palette.text?.secondary || theme.palette.colors.grey_600,
    },
  };
});

export const MuiListItemContent = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const NoDataText = styled(Box)(({ theme }) => ({
  padding: `${rem(12)} ${rem(20)}`,
  fontSize: rem(14),
  color: theme.palette.text?.secondary || theme.palette.colors.grey_600,
  textAlign: 'center',
}));

export const AddNewButtonWrapper = styled(Box)(({ theme }) => ({
  padding: `${rem(10)} ${rem(20)}`,
  fontSize: rem(14),
  fontWeight: 500,
  color: theme.palette.primary?.main || floowColors.blue.dark,
  cursor: 'pointer',
  textAlign: 'center',
  borderTop: `${rem(1)} solid ${theme.palette.colors.grey_100}`,
  marginTop: rem(4),
  transition: 'all 0.15s ease-in-out',

  '&:hover': {
    background: `${theme.palette.primary?.main || floowColors.blue.dark}10`,
  },
}));

export const AutoCompleteValue = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'size',
})<{ size?: number }>(({ size = 40 }) => ({
  width: rem(size),
  minWidth: rem(size),
}));

export const CheckBoxWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  marginLeft: rem(8),
});
