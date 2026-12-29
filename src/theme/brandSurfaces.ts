import type { Theme } from '@mui/material/styles';
import { floowColors } from './colors';

/**
 * The Volt "badge" look used for icon tiles, selected chips and open/close knobs: ink with a
 * lime icon in light mode, flipped to lime with an ink icon in dark mode so it stays visible.
 */
export const brandInverse = (theme: Theme) => {
  const dark = theme.palette.mode === 'dark';
  return {
    backgroundColor: dark ? floowColors.brand.lime : floowColors.brand.ink,
    color: dark ? floowColors.brand.ink : floowColors.brand.lime,
  };
};

/** Focus ring colour that shows on both light and dark backgrounds. */
export const brandFocusColor = (theme: Theme) =>
  theme.palette.mode === 'dark' ? floowColors.brand.lime : floowColors.brand.ink;
