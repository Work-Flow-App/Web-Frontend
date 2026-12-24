import React, { useEffect, useRef } from 'react';
import { Tooltip } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { JobWorkflowStepResponse } from '../../../../services/api';
import { currentStepIndex, isDone, isInProgress, isSkipped } from './jobRules';
import * as S from './JobOverview.styles';

interface StepBarProps {
  steps: JobWorkflowStepResponse[];
  value: number | 'all';
  onPick: (value: number | 'all') => void;
  /** Steps with something in them get a dot */
  filled: Set<number>;
  /** What the dot stands for: "messages", "hours" */
  filledWith: string;
  /** Goes at the end of the line that names the chosen step */
  children?: React.ReactNode;
}

const stateOf = (step: JobWorkflowStepResponse, isNow: boolean) => (isSkipped(step) ? 'skipped' : isDone(step) ? 'done' : isNow ? 'now' : 'next');
const says = (step: JobWorkflowStepResponse, isNow: boolean) =>
  isSkipped(step) ? 'Skipped' : isDone(step) ? 'Done' : isInProgress(step) ? 'In progress' : isNow ? 'Next to start' : 'Not started';

/** All the job's steps in a row, to jump straight to one. */
export const StepBar: React.FC<StepBarProps> = ({ steps, value, onPick, filled, filledWith, children }) => {
  const current = currentStepIndex(steps);
  const chosen = steps.findIndex((step) => step.id === value);
  const row = useRef<HTMLDivElement>(null);

  // A long job has more steps than fit, so the chosen one is brought into sight
  useEffect(() => {
    const box = row.current;
    const button = box?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (box && button) box.scrollTo({ left: button.offsetLeft - (box.clientWidth - button.clientWidth) / 2 });
  }, [value, steps.length]);

  return (
    <S.StepBarBox>
      <S.StepBarRow ref={row} role="group" aria-label="Choose a step">
        <S.StepBarAll $on={value === 'all'} aria-pressed={value === 'all'} onClick={() => onPick('all')}>
          All
        </S.StepBarAll>
        {steps.map((step, i) => {
          const name = step.name || 'No name';
          const state = stateOf(step, i === current);
          const has = step.id !== undefined && filled.has(step.id);
          return (
            <Tooltip key={step.id ?? i} title={name} placement="top" enterDelay={250}>
              <S.StepBarStep
                $on={i === chosen}
                $first={i === 0}
                $reached={current < 0 || i <= current}
                aria-pressed={i === chosen}
                aria-label={`Step ${i + 1}, ${name}. ${says(step, i === current)}${has ? `, has ${filledWith}` : ''}`}
                onClick={() => step.id !== undefined && onPick(step.id)}
              >
                <S.Marker $state={state}>{state === 'done' ? <CheckRoundedIcon sx={{ fontSize: 18 }} /> : i + 1}</S.Marker>
                {has && <span className="dot" />}
              </S.StepBarStep>
            </Tooltip>
          );
        })}
      </S.StepBarRow>
      <S.StepBarName>
        <div aria-live="polite">
          <b>{chosen < 0 ? 'All steps' : `${chosen + 1}, ${steps[chosen].name || 'No name'}`}</b>
          {chosen >= 0 && <span>{says(steps[chosen], chosen === current)}</span>}
        </div>
        {children}
      </S.StepBarName>
    </S.StepBarBox>
  );
};
