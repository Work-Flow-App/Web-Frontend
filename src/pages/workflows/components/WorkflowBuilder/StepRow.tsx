import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { nudge, stepTime, withExpected, withLatest, withUnit, type Step, type Unit } from './steps';
import { TimeStepper } from './TimeStepper';
import * as S from './WorkflowBuilder.styles';

const UNITS: { value?: Unit; label: string }[] = [{ label: 'Any time' }, { value: 'hours', label: 'Hours' }, { value: 'days', label: 'Days' }];

interface StepRowProps {
  step: Step;
  number: number;
  open: boolean;
  timeOpen: boolean;
  /** It was saved without a name */
  unnamed: boolean;
  first: boolean;
  last: boolean;
  onOpen: () => void;
  onTime: () => void;
  onChange: (step: Step) => void;
  onMove: (by: 1 | -1) => void;
  onRemove: () => void;
  onEnter: () => void;
}

/** One step: its name is typed right in the list, and the rest opens below it. */
export const StepRow: React.FC<StepRowProps> = ({ step, number, open, timeOpen, unnamed, first, last, onOpen, onTime, onChange, onMove, onRemove, onEnter }) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: step.key });
  const { unit, expected, latest } = step;

  return (
    <S.Row ref={setNodeRef} $open={open} $dragging={isDragging} style={{ transform: CSS.Translate.toString(transform), transition }} data-step={step.key}>
      <div className="line">
        <S.Handle ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Move step ${number}`} title="Drag to move">
          <b>{number}</b>
          <DragIndicatorRoundedIcon />
        </S.Handle>
        <div className="words">
          <S.Name
            multiline
            value={step.name}
            placeholder="Name this step"
            error={unnamed}
            onFocus={onOpen}
            onChange={(event) => onChange({ ...step, name: event.target.value.replace(/\n/g, ' ') })}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
              event.preventDefault();
              onEnter();
            }}
            inputProps={{ 'aria-label': `Step ${number}` }}
          />
          {step.optional && <small>Can be skipped</small>}
        </div>
        <S.Time $set={Boolean(unit)} aria-expanded={timeOpen} aria-label={`Time for step ${number}: ${stepTime(step)}`} onClick={onTime}>
          {stepTime(step)}
        </S.Time>
      </div>

      {open && (
        <S.Details>
          <S.Note
            multiline
            minRows={2}
            value={step.note}
            placeholder="Add a note for your worker"
            onChange={(event) => onChange({ ...step, note: event.target.value })}
            inputProps={{ 'aria-label': 'Note for your worker' }}
          />
          {timeOpen && (
            <S.Times>
              <S.Units role="group" aria-label="How long it takes">
                {UNITS.map(({ value, label }) => (
                  <S.UnitPick key={label} $on={unit === value} aria-pressed={unit === value} onClick={() => onChange(withUnit(step, value))}>
                    {label}
                  </S.UnitPick>
                ))}
              </S.Units>
              {unit && (
                <S.Steppers>
                  <TimeStepper label="Should take" tone="good" minutes={expected} unit={unit} onChange={(minutes) => onChange(withExpected(step, minutes))} />
                  <div>
                    {latest ? (
                      <>
                        <TimeStepper label="Late after" tone="late" minutes={latest} unit={unit} above={expected} onChange={(minutes) => onChange(withLatest(step, minutes))} />
                        <S.Link onClick={() => onChange(withLatest(step))}>No late time</S.Link>
                      </>
                    ) : (
                      <>
                        <b className="never">Never late</b>
                        <S.Wide onClick={() => onChange(withLatest(step, nudge(expected ?? 0, unit, 1)))}>Add a late time</S.Wide>
                      </>
                    )}
                  </div>
                </S.Steppers>
              )}
            </S.Times>
          )}
          <S.Acts>
            <S.Round aria-label="Move up" disabled={first} onClick={() => onMove(-1)}>
              <ArrowUpwardRoundedIcon />
            </S.Round>
            <S.Round aria-label="Move down" disabled={last} onClick={() => onMove(1)}>
              <ArrowDownwardRoundedIcon />
            </S.Round>
            <S.Round aria-label="Remove this step" onClick={onRemove}>
              <DeleteOutlineRoundedIcon />
            </S.Round>
            <S.Link onClick={() => onChange({ ...step, optional: !step.optional })}>{step.optional ? 'Make it needed' : 'Make it optional'}</S.Link>
          </S.Acts>
        </S.Details>
      )}
    </S.Row>
  );
};
