/**
 * Shared button motion. Everything here animates only `transform` and `opacity`,
 * which the browser runs on the GPU, so it costs nothing noticeable even on
 * low-end phones. All of it is switched off for people who ask their device to
 * reduce motion.
 */
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export const buttonMotion = ({ sheen }: { sheen: boolean }) => ({
  position: 'relative' as const,
  overflow: 'hidden' as const,
  isolation: 'isolate' as const,

  // Icons react to hover: a start icon (e.g. +) grows and turns slightly,
  // an end icon (e.g. an arrow) slides forward.
  '& .MuiButton-startIcon, & .MuiButton-endIcon': {
    transition: `transform 0.35s ${EASE}`,
  },
  '&:hover:not(.Mui-disabled) .MuiButton-startIcon': {
    transform: 'scale(1.15) rotate(-8deg)',
  },
  '&:hover:not(.Mui-disabled) .MuiButton-endIcon': {
    transform: 'translateX(3px)',
  },

  // A soft light sweeps across filled buttons on hover.
  ...(sheen && {
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      pointerEvents: 'none',
      background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.45) 50%, transparent 70%)',
      transform: 'translateX(-120%)',
      transition: `transform 0.7s ${EASE}`,
    },
    '&:hover:not(.Mui-disabled)::after': {
      transform: 'translateX(120%)',
    },
  }),

  // Press: a quick, springy squeeze.
  '&:active:not(.Mui-disabled)': {
    transform: 'scale(0.97)',
    transitionDuration: '0.08s',
  },

  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&::after': { display: 'none' },
    '& .MuiButton-startIcon, & .MuiButton-endIcon': { transition: 'none', transform: 'none !important' },
    '&:hover, &:active': { transform: 'none !important' },
  },
});
