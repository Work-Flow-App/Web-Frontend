import type { ReactNode } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';

export type ButtonVariant = 'contained' | 'outlined' | 'text';
export type ButtonColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'error';
export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps {
  /**
   * Turns the button into a link (e.g. tel:, mailto: or a map address). Use with target/rel
   * for links that open a new tab.
   */
  href?: string;
  target?: string;
  rel?: string;

  /** Accessible name when the visible text isn't enough */
  'aria-label'?: string;

  /**
   * Button content
   */
  children: ReactNode;

  /**
   * Button variant style
   * @default 'contained'
   */
  variant?: ButtonVariant;

  /**
   * Button color
   * @default 'primary'
   */
  color?: ButtonColor;

  /**
   * Button size
   * @default 'medium'
   */
  size?: ButtonSize;

  /**
   * Icon to display before the button text
   */
  startIcon?: ReactNode;

  /**
   * Icon to display after the button text
   */
  endIcon?: ReactNode;

  /**
   * If true, the button will take up the full width of its container
   * @default false
   */
  fullWidth?: boolean;

  /**
   * If true, the button will be disabled
   * @default false
   */
  disabled?: boolean;

  /**
   * If true, shows loading spinner
   * @default false
   */
  loading?: boolean;

  /**
   * Click handler
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * Button type attribute
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';

  /**
   * Additional CSS classes
   */
  className?: string;

  /**
   * Custom styles using MUI sx prop
   */
  sx?: SxProps<Theme>;
}
