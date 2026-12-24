import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { restrictToVertical } from './restrictToVertical';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { workflowService, type WorkflowWithStepsResponse } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { StartSteps } from './StartSteps';
import { StepRow } from './StepRow';
import { newStep, stepsFrom, toRequest, type Step } from './steps';
import { Wheel } from './Wheel';
import * as S from './WorkflowBuilder.styles';

const asSaved = (steps: Step[]) => JSON.stringify(toRequest(steps));

/** The steps every job with this workflow follows: written as a list, shown as a wheel. */
export const WorkflowBuilder: React.FC<{ workflow: WorkflowWithStepsResponse }> = ({ workflow }) => {
  const navigate = useNavigate();
  const leave = () => navigate(`/company/workflows?look=${workflow.id}`);
  const { showSuccess, showError } = useSnackbar();
  const [steps, setSteps] = useState(() => stepsFrom(workflow.steps));
  const [saved, setSaved] = useState(() => asSaved(steps));
  const [selectedKey, setSelectedKey] = useState(steps[0]?.key);
  const [open, setOpen] = useState(false);
  const [timeKey, setTimeKey] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ step: Step; index: number } | null>(null);
  const [next, setNext] = useState('');
  const [unnamed, setUnnamed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const nextRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Typed at the bottom but not added yet counts too
  const changed = asSaved(steps) !== saved || next.trim() !== '';
  const selected = Math.max(0, steps.findIndex((step) => step.key === selectedKey));

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const pick = useCallback(
    (index: number) => {
      const key = steps[index]?.key;
      if (!key) return;
      setSelectedKey(key);
      setOpen(true);
      setTimeKey(null);
      // Beside the wheel the list can be long. Above it, on a phone, the page shouldn't jump.
      if (window.innerWidth < 1200) return;
      requestAnimationFrame(() => listRef.current?.querySelector(`[data-step="${key}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    },
    [steps]
  );

  const change = (step: Step) => setSteps((all) => all.map((one) => (one.key === step.key ? step : one)));
  const move = (from: number, to: number) => {
    if (to >= 0 && to < steps.length) setSteps(arrayMove(steps, from, to));
  };
  const drop = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(steps.findIndex((step) => step.key === active.id), steps.findIndex((step) => step.key === over.id));
  };

  const add = (names: string[]) => {
    const added = names.map(newStep);
    setSteps([...steps, ...added]);
    setSelectedKey(added[0].key);
    setOpen(false);
    setNext('');
    if (names.length === 1) requestAnimationFrame(() => nextRef.current?.focus());
  };
  const remove = (index: number) => {
    setRemoved({ step: steps[index], index });
    setSteps(steps.filter((_, i) => i !== index));
    setSelectedKey((steps[index + 1] ?? steps[index - 1])?.key);
    setOpen(false);
  };
  const putBack = () => {
    if (!removed) return;
    setSteps([...steps.slice(0, removed.index), removed.step, ...steps.slice(removed.index)]);
    setSelectedKey(removed.step.key);
    setOpen(true);
    setRemoved(null);
  };

  const save = async () => {
    if (saving || !workflow.id) return false;
    const sending = next.trim() ? [...steps, newStep(next.trim())] : steps;
    const nameless = sending.find((step) => !step.name.trim());
    if (nameless) {
      setUnnamed(true);
      setSelectedKey(nameless.key);
      setOpen(true);
      showError('Give every step a name first.');
      return false;
    }
    setSaving(true);
    setSteps(sending);
    setNext('');
    try {
      await workflowService.bulkUpdateWorkflow(workflow.id, { name: workflow.name, description: workflow.description ?? undefined, steps: toRequest(sending) });
      // New steps get their id now. What was typed in the meantime stays.
      const fresh = await workflowService.getWorkflowWithSteps(workflow.id).then(
        (response) => stepsFrom(response.data.steps),
        () => []
      );
      const ids = new Map(sending.map((step, index) => [step.key, fresh.length === sending.length ? fresh[index].id : step.id]));
      const withIds = (all: Step[]) => all.map((step) => ({ ...step, id: step.id ?? ids.get(step.key) }));
      setSaved(asSaved(withIds(sending)));
      setSteps(withIds);
      setRemoved(null);
      setUnnamed(false);
      showSuccess('Workflow saved');
      return true;
    } catch (error) {
      showError(extractErrorMessage(error, "That didn't save. Try again."));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveButton = (
    <S.Save $ready={changed} disabled={saving} aria-disabled={!changed} onClick={() => changed && void save()}>
      {saving ? 'Saving…' : changed ? 'Save' : 'Saved'}
    </S.Save>
  );

  return (
    <Page>
      <S.Around>
        <S.Back onClick={() => (changed ? setLeaving(true) : leave())}>
          <ArrowBackIosNewRoundedIcon />
          All workflows
        </S.Back>
        <S.Head>
          <h1>{workflow.name}</h1>
          <p>
            {steps.length === 0
              ? 'What happens on this kind of job? Add the first step, then the next one.'
              : `${steps.length === 1 ? '1 step' : `${steps.length} steps`}. New jobs with this workflow follow them. Jobs already started keep their own.`}
          </p>
          {(steps.length > 0 || changed) && saveButton}
        </S.Head>

        {steps.length === 0 ? (
          <StartSteps onAdd={add} />
        ) : (
          <S.Columns>
            <Wheel steps={steps} selected={selected} onPick={pick} onChange={change} />
            <S.Paper aria-label="Steps">
              <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVertical]} onDragEnd={drop}>
                <SortableContext items={steps.map((step) => step.key)} strategy={verticalListSortingStrategy}>
                  <S.List ref={listRef}>
                    {steps.map((step, index) => (
                      <StepRow
                        key={step.key}
                        step={step}
                        number={index + 1}
                        open={open && index === selected}
                        timeOpen={open && index === selected && timeKey === step.key}
                        unnamed={unnamed && !step.name.trim()}
                        first={index === 0}
                        last={index === steps.length - 1}
                        onOpen={() => {
                          setSelectedKey(step.key);
                          setOpen(true);
                        }}
                        onTime={() => {
                          setTimeKey(open && index === selected && timeKey === step.key ? null : step.key);
                          setSelectedKey(step.key);
                          setOpen(true);
                        }}
                        onChange={change}
                        onMove={(by) => move(index, index + by)}
                        onRemove={() => remove(index)}
                        onEnter={() => nextRef.current?.focus()}
                      />
                    ))}
                  </S.List>
                </SortableContext>
              </DndContext>
              <S.Next
                onSubmit={(event) => {
                  event.preventDefault();
                  if (next.trim()) add([next.trim()]);
                }}
              >
                <AddRoundedIcon />
                <input ref={nextRef} aria-label="Add the next step" placeholder="What happens next?" value={next} onChange={(event) => setNext(event.target.value)} />
                <button type="submit">Add</button>
              </S.Next>
            </S.Paper>
          </S.Columns>
        )}

        {removed && (
          <S.Undo role="status">
            <span>{removed.step.name || 'The step'} removed</span>
            <button type="button" onClick={putBack}>
              Put it back
            </button>
          </S.Undo>
        )}
      </S.Around>

      <AskDialog
        open={leaving}
        title="Save your changes?"
        text={`You changed “${workflow.name}”. If you leave without saving, the changes are lost.`}
        choices={[
          { label: 'Save and leave', look: 'main', onPick: async () => ((await save()) ? leave() : setLeaving(false)) },
          { label: 'Leave without saving', look: 'danger', onPick: leave },
          { label: 'Keep editing', look: 'plain', onPick: () => setLeaving(false) },
        ]}
        onClose={() => setLeaving(false)}
      />
    </Page>
  );
};
