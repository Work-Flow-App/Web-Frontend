import React from 'react';
import { Box, ButtonBase, Typography, alpha, useTheme } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';

const ACCENT = '#A3E635';

interface SheetStepperProps {
  steps: string[];
  activeStep: number;
  /** Only finished steps can be clicked, so users can jump back but not skip ahead. */
  onStepClick: (index: number) => void;
  /** Hide the labels (phones); the dots and line stay. */
  compact?: boolean;
}

export const SheetStepper: React.FC<SheetStepperProps> = ({ steps, activeStep, onStepClick, compact }) => {
  const theme = useTheme();
  const count = steps.length;
  const inset = `${50 / count}%`;
  const fill = count > 1 ? (activeStep / (count - 1)) * (100 - 100 / count) : 0;

  return (
    <Box
      component="nav"
      aria-label="Create job steps"
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        pb: compact ? 1 : 2,
        userSelect: 'none',
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: inset,
          right: inset,
          top: 15,
          height: 3,
          borderRadius: 999,
          bgcolor: alpha(theme.palette.text.primary, 0.08),
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: inset,
          top: 15,
          height: 3,
          width: `${fill}%`,
          borderRadius: 999,
          bgcolor: ACCENT,
          transition: 'width 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
      {steps.map((label, i) => {
        const done = i < activeStep;
        const active = i === activeStep;
        return (
          <ButtonBase
            key={label}
            disabled={!done}
            onClick={() => onStepClick(i)}
            aria-current={active ? 'step' : undefined}
            aria-label={`${label}${done ? ' (completed)' : active ? ' (current)' : ''}`}
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              borderRadius: 2,
              minHeight: 44,
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 600,
                bgcolor: done ? ACCENT : active ? 'text.primary' : alpha(theme.palette.text.primary, 0.06),
                color: done ? '#16181B' : active ? 'background.paper' : 'text.secondary',
                boxShadow: active ? `0 0 0 6px ${alpha(theme.palette.text.primary, 0.08)}` : 'none',
                transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
              }}
            >
              {done ? <CheckRoundedIcon sx={{ fontSize: 18 }} /> : i + 1}
            </Box>
            {!compact && (
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: active ? 600 : 500,
                  color: active || done ? 'text.primary' : 'text.secondary',
                  textAlign: 'center',
                  px: 0.5,
                }}
              >
                {label}
              </Typography>
            )}
          </ButtonBase>
        );
      })}
    </Box>
  );
};
