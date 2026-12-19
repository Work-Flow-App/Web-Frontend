import { styled, alpha } from '@mui/material/styles';
import { Button as MuiButton, LinearProgress as MuiLinearProgress } from '@mui/material';
import { rem, em, Bold } from '../Typography/utility';
import type { ButtonColor, ButtonVariant, ButtonSize } from './Button.types';
import { buttonMotion } from '../../../theme/buttonMotion';

interface StyledButtonProps {
  buttonColor: ButtonColor;
  buttonVariant: ButtonVariant;
  buttonSize: ButtonSize;
}

export const StyledButton = styled(MuiButton, {
  shouldForwardProp: (prop) => !['buttonColor', 'buttonVariant', 'buttonSize'].includes(prop as string),
})<StyledButtonProps>(({ theme, buttonColor, buttonVariant, buttonSize, fullWidth }) => {
  const { palette, shadows } = theme;

  // Get color based on buttonColor prop.
  // For 'primary', we use palette.buttonColors.primary which is driven by the
  // active theme preset's buttonPrimary value — keeping buttons on-brand while
  // allowing each theme to specify an optimal button shade independently.
  const getColor = () => {
    switch (buttonColor) {
      case 'primary':
        return palette.buttonColors.primary;
      case 'secondary':
        return palette.secondary.main;
      case 'tertiary':
        return palette.tertiary.main;
      case 'success':
        return palette.success.main;
      case 'error':
        return palette.error.main;
      case 'warning':
        return palette.warning.main;
      default:
        return palette.buttonColors.primary;
    }
  };

  // Light background color for soft/tonal contained style on non-primary buttons
  const getLightBgColor = () => {
    switch (buttonColor) {
      case 'secondary':
        return palette.secondary.light;
      case 'tertiary':
        return palette.tertiary.light;
      case 'success':
        return palette.success.light;
      case 'error':
        return palette.error.bgLight || palette.error.light;
      case 'warning':
        return palette.warning.light;
      default:
        return null;
    }
  };

  const getHoverColor = () => {
    switch (buttonColor) {
      case 'primary':
        return palette.buttonColors.primaryHover;
      case 'secondary':
        return palette.secondary.main;
      case 'tertiary':
        return palette.tertiary.main;
      case 'success':
        return palette.success.main;
      case 'error':
        return palette.error.main;
      case 'warning':
        return palette.warning.main;
      default:
        return palette.buttonColors.primaryHover;
    }
  };

  const color = getColor();
  // Outlined and text variants sit on the page surface, so primary uses a readable shade
  // (ink for the lime "Volt" accent) rather than the fill color.
  const textColor = buttonColor === 'primary' ? palette.buttonColors.primaryText : color;
  const lightBgColor = getLightBgColor();
  const hoverColor = getHoverColor();
  const isNonPrimary = buttonColor !== 'primary' && lightBgColor !== null;

  // Size styles
  const getSizeStyles = () => {
    switch (buttonSize) {
      case 'small':
        return {
          height: rem(36),
          padding: `${rem(8)} ${rem(16)}`,
          fontSize: rem(12),
          borderRadius: rem(10),
          gap: rem(8),
          minWidth: fullWidth ? 'unset' : 'auto',
        };
      case 'large':
        return {
          height: rem(51),
          padding: `${rem(12)} ${rem(24)}`,
          fontSize: rem(20), // From Figma
          lineHeight: rem(27), // From Figma
          borderRadius: rem(12),
          gap: rem(10),
          minWidth: fullWidth ? 'unset' : rem(451), // 28.1875rem from Figma
          fontWeight: 700, // Bold from Figma, overrides base _800
          letterSpacing: em(0.005), // From Figma
        };
      case 'medium':
      default:
        return {
          height: rem(51),
          padding: `${rem(12)} ${rem(24)}`,
          fontSize: rem(14),
          borderRadius: rem(12),
          gap: rem(10),
          minWidth: fullWidth ? 'unset' : 'auto',
        };
    }
  };

  return {
    ...buttonMotion({ sheen: buttonVariant === 'contained' }),
    ...getSizeStyles(),
    display: 'flex',
    flexDirection: 'row' as const,
    justifyContent: 'center',
    alignItems: 'center',
    width: fullWidth ? '100%' : 'auto',
    fontWeight: Bold._800,
    textTransform: 'none' as const,
    boxShadow: shadows[0],
    letterSpacing: em(0.08),
    borderRadius: rem(12),
    transition: 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s ease, background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease',
    position: 'relative',

    // Unified, visible keyboard focus ring in the accent color
    '&:focus-visible': {
      outline: 'none',
      boxShadow: `0 0 0 ${rem(2)} ${palette.background.paper}, 0 0 0 ${rem(4)} ${palette.buttonColors.primary}`,
    },

    // Responsive styles for large size button
    ...(buttonSize === 'large' && {
      '@media (max-width: 1536px)': {
        height: rem(46),
        padding: `${rem(11)} ${rem(22)}`,
        fontSize: rem(18),
        lineHeight: rem(24),
        minWidth: fullWidth ? 'unset' : rem(400),
      },
      '@media (max-width: 1366px)': {
        height: rem(42),
        padding: `${rem(10)} ${rem(20)}`,
        fontSize: rem(16),
        lineHeight: rem(22),
        minWidth: fullWidth ? 'unset' : rem(350),
      },
    }),

    // Responsive styles for medium size button
    ...(buttonSize === 'medium' && {
      '@media (min-width: 1921px)': {
        height: rem(54),
        padding: `${rem(13)} ${rem(26)}`,
        fontSize: rem(15),
      },
      '@media (max-width: 1536px)': {
        height: rem(46),
        padding: `${rem(11)} ${rem(22)}`,
        fontSize: rem(13),
      },
      '@media (max-width: 1366px)': {
        height: rem(42),
        padding: `${rem(10)} ${rem(20)}`,
        fontSize: rem(12),
      },
    }),

    // Responsive styles for small size button
    ...(buttonSize === 'small' && {
      '@media (min-width: 1921px)': {
        height: rem(40),
        padding: `${rem(9)} ${rem(18)}`,
        fontSize: rem(13),
      },
      '@media (max-width: 1536px)': {
        height: rem(32),
        padding: `${rem(7)} ${rem(14)}`,
        fontSize: rem(11),
      },
      '@media (max-width: 1366px)': {
        height: rem(30),
        padding: `${rem(6)} ${rem(12)}`,
        fontSize: rem(10),
      },
    }),

    // Contained variant
    ...(buttonVariant === 'contained' && {
      // Non-primary colors use a soft/tonal style: light bg + colored text
      // Primary keeps the solid saturated background with white text
      backgroundColor: isNonPrimary ? lightBgColor! : color,
      color: isNonPrimary ? color : palette.buttonColors.primaryContrast,
      '&:hover': {
        backgroundColor: hoverColor,
        // The hover fill is the button's own colour, so the label needs a contrast colour
        // (using the same colour made the label vanish, e.g. the red Delete button).
        color: isNonPrimary ? palette.getContrastText(hoverColor) : palette.buttonColors.primaryContrast,
        transform: 'translateY(-1px)',
        boxShadow: `0 ${rem(8)} ${rem(20)} -${rem(6)} ${alpha(color, 0.6)}`,
      },
      '&.Mui-disabled': {
        backgroundColor: palette.mode === 'dark' ? palette.grey[800] : palette.colors.black_25,
        color: palette.text.disabled,
      },
    }),

    // Outlined variant
    ...(buttonVariant === 'outlined' && {
      // Use the surface background so the button sits on the current surface
      backgroundColor: 'transparent',
      color: textColor,
      border: `${rem(1.5)} solid ${textColor}`,
      '&:hover': {
        backgroundColor: palette.buttonColors.primaryHover,
        borderColor: palette.buttonColors.primaryHover,
        color: palette.buttonColors.primaryContrast,
        transform: 'translateY(-1px)',
        boxShadow: palette.boxShadow.buttonShadow,
      },
      '&.Mui-disabled': {
        borderColor: palette.text.disabled,
        color: palette.text.disabled,
      },
    }),

    // Text variant
    ...(buttonVariant === 'text' && {
      backgroundColor: 'transparent',
      color: textColor,
      fontSize: '90%',
      fontWeight: theme.typography.fontWeightRegular,
      '&:hover': {
        backgroundColor: alpha(textColor, 0.08),
        color: textColor,
      },
      '&.Mui-disabled': {
        color: palette.text.disabled,
      },
    }),
  };
});

export const ButtonLoader = styled(MuiLinearProgress)(({ theme }) => {
  const { palette, spacing } = theme;

  return {
    position: 'absolute',
    width: '100%',
    bottom: 0,
    left: 0,
    borderBottomLeftRadius: spacing(0.5),
    borderBottomRightRadius: spacing(0.5),
    height: rem(2),
    '& .MuiLinearProgress-bar': {
      backgroundColor: palette.primary.contrastText,
    },
  };
});
