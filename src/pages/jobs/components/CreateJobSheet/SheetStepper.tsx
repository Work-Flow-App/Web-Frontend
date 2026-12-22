import React from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import * as S from './SheetStepper.styles';

interface SheetStepperProps {
  steps: string[];
  activeStep: number;
  /** Only finished steps can be clicked, so users can jump back but not skip ahead. */
  onStepClick: (index: number) => void;
  /** Hide the labels (phones); the dots and line stay. */
  compact?: boolean;
}

export const SheetStepper: React.FC<SheetStepperProps> = ({ steps, activeStep, onStepClick, compact }) => {
  const count = steps.length;
  const inset = `${50 / count}%`;
  const fill = count > 1 ? (activeStep / (count - 1)) * (100 - 100 / count) : 0;

  return (
    <S.Nav aria-label="Create job steps" $count={count} $compact={compact}>
      <S.Track aria-hidden $inset={inset} />
      <S.Fill aria-hidden $inset={inset} $pct={fill} />
      {steps.map((label, i) => {
        const done = i < activeStep;
        const active = i === activeStep;
        const state = done ? 'done' : active ? 'active' : 'todo';
        return (
          <S.Step
            key={label}
            disabled={!done}
            onClick={() => onStepClick(i)}
            aria-current={active ? 'step' : undefined}
            aria-label={`${label}${done ? ' (completed)' : active ? ' (current)' : ''}`}
          >
            <S.Dot $state={state}>{done ? <CheckRoundedIcon /> : i + 1}</S.Dot>
            {!compact && <S.Label $state={state}>{label}</S.Label>}
          </S.Step>
        );
      })}
    </S.Nav>
  );
};
