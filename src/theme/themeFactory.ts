import { createTheme } from '@mui/material/styles';
import type { ThemeOptions } from '@mui/material/styles';
import { rem } from '../components/UI/Typography/utility';
import overrides from './overrides';
import transitions from './transitions';
import typography from './typography';
import spacingConfig from './spacing';
import { getPalette } from './palette';
import type { CustomThemeColors } from './palette';

// Augment theme with custom fontSize scale and font weights
declare module '@mui/material/styles' {
  interface Theme {
    fontSize: {
      xs: string;
      sm: string;
      base: string;
      lg: string;
      xl: string;
      '2xl': string;
      '3xl': string;
      '4xl': string;
      '5xl': string;
      '6xl': string;
      '7xl': string;
      '8xl': string;
      '9xl': string;
    };
  }
  interface ThemeOptions {
    fontSize?: {
      xs?: string;
      sm?: string;
      base?: string;
      lg?: string;
      xl?: string;
      '2xl'?: string;
      '3xl'?: string;
      '4xl'?: string;
      '5xl'?: string;
      '6xl'?: string;
      '7xl'?: string;
      '8xl'?: string;
      '9xl'?: string;
    };
  }
  interface TypographyVariants {
    fontWeightSemiBold: number;
  }
  interface TypographyVariantsOptions {
    fontWeightSemiBold?: number;
  }
}

export interface AppThemeOptions {
  mode: 'light' | 'dark';
  customColors?: CustomThemeColors;
}

export const createAppTheme = ({ mode, customColors }: AppThemeOptions) => {
  const palette = getPalette(mode, customColors);

  // Dynamic overrides for buttons — these apply to raw MUI <Button> components.
  // Our custom StyledButton (Button.styles.ts) reads directly from palette.buttonColors,
  // but raw MUI buttons (used in some third-party components and ThemeSettings) rely on these.
  const dynamicOverrides = {
    ...overrides,
    MuiButton: {
      ...overrides?.MuiButton,
      styleOverrides: {
        ...overrides?.MuiButton?.styleOverrides,
        containedPrimary: {
          backgroundColor: palette.buttonColors.primary,
          color: palette.buttonColors.primaryContrast,
          '&:hover': {
            backgroundColor: palette.buttonColors.primaryHover,
          },
        },
        outlinedPrimary: {
          color: palette.buttonColors.primaryText,
          borderColor: palette.buttonColors.primaryText,
          '&:hover': {
            borderColor: palette.buttonColors.primaryHover,
            backgroundColor: palette.primary.alert,
          },
        },
      },
    },
  };

  const themeOptions: ThemeOptions = {
    palette,
    components: dynamicOverrides,
    spacing: spacingConfig.unit,
    transitions: transitions as any,
    typography,
    shape: {
      borderRadius: 12,
    },
    fontSize: {
      xs: rem(12),
      sm: rem(14),
      base: rem(16),
      lg: rem(18),
      xl: rem(20),
      '2xl': rem(24),
      '3xl': rem(30),
      '4xl': rem(36),
      '5xl': rem(48),
      '6xl': rem(60),
      '7xl': rem(72),
      '8xl': rem(96),
      '9xl': rem(128),
    },
  };

  return createTheme(themeOptions);
};
