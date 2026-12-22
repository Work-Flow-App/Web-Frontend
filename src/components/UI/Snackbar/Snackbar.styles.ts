import styled from '@emotion/styled';
import type { SnackbarVariant } from './ISnackbar';
import { floowColors } from '../../../theme/colors';

export const SnackbarWrapper = styled.div`
  /* Container for the snackbar */
`;

interface SnackbarContentProps {
  variant: SnackbarVariant;
  isDark?: boolean;
}

const getVariantAccent = (variant: SnackbarVariant) => {
  switch (variant) {
    case 'error':
      return { main: floowColors.error.main, rgb: '251, 44, 54' };
    case 'warning':
      return { main: floowColors.warning.main, rgb: '255, 165, 0' };
    case 'info':
      return { main: floowColors.info.main, rgb: '33, 150, 243' };
    case 'success':
    default:
      return { main: floowColors.success.main, rgb: '0, 166, 62' };
  }
};

/** Frosted-glass card: blurred page behind it, a faint tint of the message colour, a thin light edge. */
export const SnackbarContent = styled.div<SnackbarContentProps>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 14px 18px;
  min-width: 344px;
  max-width: 600px;
  overflow: hidden;
  isolation: isolate;
  background: ${({ variant, isDark }) => {
    const { rgb } = getVariantAccent(variant);
    return isDark
      ? `linear-gradient(135deg, rgba(${rgb}, 0.38), rgba(${rgb}, 0.14) 70%), rgba(22, 24, 28, 0.82)`
      : `linear-gradient(135deg, rgba(${rgb}, 0.3), rgba(${rgb}, 0.1) 70%), rgba(255, 255, 255, 0.84)`;
  }};
  -webkit-backdrop-filter: blur(18px) saturate(170%);
  backdrop-filter: blur(18px) saturate(170%);
  color: ${({ isDark }) => (isDark ? '#F3F4F6' : floowColors.brand.ink)};
  border: 1px solid ${({ variant }) => `rgba(${getVariantAccent(variant).rgb}, 0.55)`};
  border-radius: 16px;
  box-shadow:
    0 16px 40px -8px ${({ variant }) => `rgba(${getVariantAccent(variant).rgb}, 0.5)`},
    0 4px 14px rgba(0, 0, 0, ${({ isDark }) => (isDark ? 0.5 : 0.14)}),
    inset 0 1px 0 rgba(255, 255, 255, ${({ isDark }) => (isDark ? 0.1 : 0.8)});
  font-family: 'Manrope', sans-serif;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;

  /* Coloured edge so the type reads at a glance */
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 5px;
    background: ${({ variant }) => getVariantAccent(variant).main};
  }
  animation: snackbarGlassIn 0.34s cubic-bezier(0.16, 1, 0.3, 1);

  @keyframes snackbarGlassIn {
    from {
      transform: translateY(16px) scale(0.96);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  /* Browsers without backdrop-filter get a more solid card so the text stays readable */
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    background: ${({ isDark }) => (isDark ? 'rgba(28, 30, 34, 0.96)' : 'rgba(255, 255, 255, 0.97)')};
  }

  @media (max-width: 600px) {
    min-width: 280px;
    max-width: calc(100vw - 32px);
  }
`;

export const MessageContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;

export const IconWrapper = styled.div<{ variant: SnackbarVariant }>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #ffffff;
  background: ${({ variant }) => getVariantAccent(variant).main};
  box-shadow: 0 4px 10px -2px ${({ variant }) => `rgba(${getVariantAccent(variant).rgb}, 0.6)`};

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const Message = styled.span`
  flex: 1;
  word-break: break-word;
  /* Several reasons from one error arrive one per line */
  white-space: pre-line;
`;

export const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
  color: inherit;
  opacity: 0.7;
  border-radius: 6px;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 1;
  }

  &:active {
    opacity: 0.6;
  }

  svg {
    width: 15px;
    height: 15px;
  }
`;
