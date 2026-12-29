import React from 'react';
import type { ButtonProps } from './Button.types';
import { StyledButton, ButtonLoader } from './Button.styles';

/**
 * Reusable Button component based on Floow design system
 * Supports multiple colors, variants, sizes, and loading states
 */
export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  startIcon,
  endIcon,
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className,
  sx,
  href,
  target,
  rel,
  'aria-label': ariaLabel,
}) => {
  return (
    <StyledButton
      type={href ? undefined : type}
      href={href}
      // target/rel only apply to links, which MUI's typing doesn't know about here
      {...(href ? { target, rel } : {})}
      aria-label={ariaLabel}
      buttonColor={color}
      buttonVariant={variant}
      buttonSize={size}
      disabled={disabled || loading}
      onClick={onClick}
      className={className}
      sx={sx}
      fullWidth={fullWidth}
      disableRipple
      disableElevation
      startIcon={startIcon}
      endIcon={endIcon}
    >
      {children}
      {!disabled && loading && <ButtonLoader />}
    </StyledButton>
  );
};

export default Button;
