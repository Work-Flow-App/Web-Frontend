import React, { useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { amountOf, minutesOf, nudge, type Unit } from './steps';
import * as S from './WorkflowBuilder.styles';

const MOST = 999;

interface TimeStepperProps {
  label: string;
  tone: 'good' | 'late';
  minutes?: number;
  unit: Unit;
  /** It can't go below this */
  above?: number;
  onChange: (minutes: number) => void;
}

/** A number of hours or days: tap minus and plus, or type it. */
export const TimeStepper: React.FC<TimeStepperProps> = ({ label, tone, minutes, unit, above = 0, onChange }) => {
  /** What's being typed, until they leave the box */
  const [text, setText] = useState<string | null>(null);
  const amount = minutes ? amountOf(minutes, unit) : undefined;
  const less = minutes ? nudge(minutes, unit, -1) : 0;

  const keep = () => {
    const typed = Number(text);
    if (text !== null && typed > 0) onChange(minutesOf(Math.min(MOST, typed), unit));
    setText(null);
  };

  return (
    <S.Stepper role="group" aria-label={label}>
      <b>
        <S.Dot $tone={tone} />
        {label}
      </b>
      <div>
        <S.Round aria-label={`${label}: less`} disabled={!minutes || less <= above || less === minutes} onClick={() => onChange(less)}>
          <RemoveRoundedIcon />
        </S.Round>
        <S.Amount>
          <input
            inputMode="decimal"
            aria-label={`${label}, in ${unit}`}
            value={text ?? amount ?? ''}
            placeholder="–"
            size={Math.max(1, String(text ?? amount ?? '').length)}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setText(event.target.value.replace(/[^\d.]/g, '').slice(0, 5))}
            onBlur={keep}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          />
          {amount === 1 ? unit.slice(0, -1) : unit}
        </S.Amount>
        <S.Round aria-label={`${label}: more`} onClick={() => onChange(minutes ? nudge(minutes, unit, 1) : minutesOf(1, unit))}>
          <AddRoundedIcon />
        </S.Round>
      </div>
    </S.Stepper>
  );
};
