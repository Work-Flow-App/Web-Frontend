import React, { useState } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import GroupRoundedIcon from '@mui/icons-material/GroupRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import type { JobResponse, JobWorkflowStepResponse } from '../../../../services/api';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { AddStepModal } from '../JobWorkflowStages/AddStepModal';
import { ChooseTeam } from './ChooseTeam';
import { WorkerFace } from './WorkerFace';
import { canMoveStep, currentStepIndex, isDone, isFinished, isSkipped, moveStep, stepTiming, workerIdsOf } from './jobRules';
import type { JobSteps } from './useJobSteps';
import * as S from './JobOverview.styles';
import { plural } from '../../../../utils/words';

interface StepsPanelProps {
  job: JobResponse;
  jobSteps: JobSteps;
  now: number;
  phone: boolean;
  openStepId: number | null;
  onOpenStep: (stepId: number | null) => void;
  /** The opened step, shown inside the list. On a phone it opens on its own screen instead. */
  renderDetails: (step: JobWorkflowStepResponse) => React.ReactNode;
  /** Shown in place of the steps of a job that can still get a workflow */
  chooseWorkflow?: React.ReactNode;
}

interface StepLineProps {
  step: JobWorkflowStepResponse;
  index: number;
  steps: JobWorkflowStepResponse[];
  current: number;
  jobSteps: JobSteps;
  now: number;
  phone: boolean;
  open: boolean;
  moving: boolean;
  onOpen: () => void;
  children?: React.ReactNode;
}

const StepLine: React.FC<StepLineProps> = ({ step, index, steps, current, jobSteps, now, phone, open, moving, onOpen, children }) => {
  const movable = moving && canMoveStep(steps, index);
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: step.id ?? `new-${index}`,
    disabled: !movable,
  });

  const isNow = index === current;
  const state = isSkipped(step) ? 'skipped' : isDone(step) ? 'done' : isNow ? 'now' : 'next';
  const workerIds = workerIdsOf(step);
  const names = workerIds.map((id) => jobSteps.workerOf(id)?.name || 'Former worker');
  const timing = stepTiming(step, now, names);
  const name = step.name || `Step ${index + 1}`;

  const button = (
    <S.StepButton aria-expanded={open} aria-current={isNow ? 'step' : undefined} disabled={moving} onClick={onOpen}>
      <S.Marker $state={state}>
        {state === 'done' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5.5 12.5 4.2 4.2L18.5 8" />
          </svg>
        ) : (
          index + 1
        )}
      </S.Marker>
      <S.StepText>
        <S.StepName $now={isNow} $skipped={state === 'skipped'}>
          {name}
        </S.StepName>
        <S.StepSays $tone={timing.tone}>{timing.text}</S.StepSays>
      </S.StepText>
      <S.Faces aria-hidden="true">
        {!isFinished(step) &&
          (workerIds.length ? (
            workerIds.slice(0, 3).map((id) => <WorkerFace key={id} id={id} worker={jobSteps.workerOf(id)} />)
          ) : (
            <S.Face $empty>+</S.Face>
          ))}
      </S.Faces>
      {!moving && (
        <S.Chevron $open={open}>
          <ChevronRightRoundedIcon />
        </S.Chevron>
      )}
    </S.StepButton>
  );

  return (
    <S.StepRow
      ref={setNodeRef}
      $now={isNow}
      $dragging={isDragging}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {!isDragging && index > 0 && <S.Rail $part="above" $done={isFinished(steps[index - 1])} />}
      {!isDragging && index < steps.length - 1 && !(phone && open) && <S.Rail $part="below" $done={isFinished(step)} />}
      {moving ? (
        <S.MoveRow>
          {button}
          {movable && (
            <S.Grip ref={setActivatorNodeRef} {...attributes} {...listeners} type="button" aria-label={`Move step ${index + 1}, ${name}`}>
              <DragIndicatorRoundedIcon />
            </S.Grip>
          )}
        </S.MoveRow>
      ) : (
        button
      )}
      {children}
    </S.StepRow>
  );
};

/** The job's steps in order. */
export const StepsPanel: React.FC<StepsPanelProps> = ({ job, jobSteps, now, phone, openStepId, onOpenStep, renderDetails, chooseWorkflow }) => {
  const { steps, workers, hasWorkflow, isLoading, isError, reload, addStep, saveOrder } = jobSteps;
  const [adding, setAdding] = useState(false);
  const [choosingTeam, setChoosingTeam] = useState(false);
  // The new order while steps are being moved; null when they aren't
  const [draft, setDraft] = useState<JobWorkflowStepResponse[] | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [showFinished, setShowFinished] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const shown = draft ?? steps;
  const current = currentStepIndex(shown);
  const live = steps.filter((step) => !isSkipped(step));
  const doneCount = live.filter(isDone).length;
  const canReorder = !phone && steps.filter((_, i) => canMoveStep(steps, i)).length > 1;

  // Phone: the finished steps at the top fold into one line, so the current step is right there
  const folded = phone && !showFinished ? (current < 0 ? 0 : shown.slice(0, current).filter(isFinished).length === current ? current : 0) : 0;

  const canChooseTeam = !draft && workers.length > 0 && steps.some((step) => !isFinished(step));

  const finishMoving = async () => {
    if (!draft) return;
    setSavingOrder(true);
    await saveOrder(draft);
    setSavingOrder(false);
    setDraft(null);
  };

  const dropped = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || !draft) return;
    const from = draft.findIndex((step) => step.id === active.id);
    const to = draft.findIndex((step) => step.id === over.id);
    setDraft(moveStep(draft, from, to));
  };

  const list = () => {
    if (isLoading) return <Loader size={32} centered minHeight="180px" />;
    if (isError) {
      return (
        <S.Empty role="alert">
          <strong>Couldn't load the steps</strong>
          Check your connection and try again.
          <S.QuietButton onClick={reload}>Try again</S.QuietButton>
        </S.Empty>
      );
    }
    if (!hasWorkflow && chooseWorkflow) return chooseWorkflow;
    if (!steps.length) {
      return (
        <S.Empty>
          <strong>No steps yet</strong>
          {hasWorkflow ? 'Add the first thing that needs doing.' : 'This job was made without a workflow, so it has no steps.'}
          {hasWorkflow && <S.MainButton onClick={() => setAdding(true)}>Add the first step</S.MainButton>}
        </S.Empty>
      );
    }
    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dropped}>
        <SortableContext items={shown.map((step, i) => step.id ?? `new-${i}`)} strategy={verticalListSortingStrategy}>
          <S.StepList>
            {shown.map((step, index) => {
              if (index < folded) return null;
              const open = !draft && step.id !== undefined && step.id === openStepId;
              return (
                <StepLine
                  key={step.id ?? index}
                  step={step}
                  index={index}
                  steps={shown}
                  current={current}
                  jobSteps={jobSteps}
                  now={now}
                  phone={phone}
                  open={open}
                  moving={Boolean(draft)}
                  onOpen={() => onOpenStep(open ? null : (step.id ?? null))}
                >
                  {open && !phone && renderDetails(step)}
                </StepLine>
              );
            })}
          </S.StepList>
        </SortableContext>
      </DndContext>
    );
  };

  return (
    <section aria-label="Steps">
      <S.StepsHead>
        <S.SectionTitle style={canChooseTeam ? { flex: 'none' } : undefined}>Steps</S.SectionTitle>
        {canChooseTeam && (
          <S.TeamButton onClick={() => setChoosingTeam(true)}>
            <GroupRoundedIcon />
            Choose team
          </S.TeamButton>
        )}
        {steps.length > 0 && (
          <>
            <S.Progress aria-hidden="true">
              {live.map((step) => (
                <S.ProgressPart key={step.id} $state={isDone(step) ? 'done' : step.id === steps[current]?.id ? 'now' : 'next'} />
              ))}
            </S.Progress>
            <S.Count>
              {doneCount} of {live.length} done
            </S.Count>
          </>
        )}
      </S.StepsHead>

      <S.Card as="div">
        {folded > 0 && (
          <S.StepButton onClick={() => setShowFinished(true)} aria-expanded={false}>
            <S.Marker $state="done">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5.5 12.5 4.2 4.2L18.5 8" />
              </svg>
            </S.Marker>
            <S.StepName $now={false} $skipped={false}>
              {plural(folded, 'step')} finished
            </S.StepName>
            <S.StepSays $tone="plain" style={{ marginTop: 0 }}>
              Show
            </S.StepSays>
          </S.StepButton>
        )}
        {list()}
      </S.Card>

      {steps.length > 0 && !isError && (
        <S.UnderList>
          {draft ? (
            <>
              <S.MainButton disabled={savingOrder} onClick={finishMoving}>
                {savingOrder ? 'Saving' : 'Done moving'}
              </S.MainButton>
              <S.QuietButton disabled={savingOrder} onClick={() => setDraft(null)}>
                Cancel
              </S.QuietButton>
              <span>Drag the dots to move a step.</span>
            </>
          ) : (
            <>
              <S.QuietButton onClick={() => setAdding(true)}>
                <AddRoundedIcon />
                Add step
              </S.QuietButton>
              {canReorder && (
                <S.QuietButton
                  onClick={() => {
                    onOpenStep(null);
                    setDraft(steps);
                  }}
                >
                  Change order
                </S.QuietButton>
              )}
            </>
          )}
        </S.UnderList>
      )}

      {choosingTeam && <ChooseTeam job={job} jobSteps={jobSteps} onClose={() => setChoosingTeam(false)} />}
      <AddStepModal
        open={adding}
        onClose={() => setAdding(false)}
        onSubmit={addStep}
        allWorkers={workers}
        nextOrderIndex={steps.length + 1}
      />
    </section>
  );
};
