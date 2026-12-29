import React, { useEffect, useState } from 'react';
import { visitLogService } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { SidePanel } from '../JobOverview/SidePanel';
import { Label, Row } from '../JobOverview/JobOverview.styles';
import { Field, MainButton, QuietButton, TextField } from '../../../../components/UI/PageParts/PageParts.styles';
import { hoursProblem, shortHours, toMinutes, type HoursForm, type Visit } from './hours';
import * as S from './JobHours.styles';

interface HoursPanelProps {
  /** The visit being changed, or nothing when adding */
  visit?: Visit;
  start: HoursForm;
  steps: { value: number; label: string }[];
  stepName: string;
  /** Whose hours these are when changing someone's */
  personName?: string;
  onClose: () => void;
  onSaved: (form: HoursForm, id?: number) => void;
}

/** Adding or changing hours. */
export const HoursPanel: React.FC<HoursPanelProps> = ({ visit, start, steps, stepName, personName, onClose, onSaved }) => {
  const { showSuccess, showError } = useSnackbar();
  const [form, setForm] = useState(start);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  // A drawer that is open from the start doesn't slide in, and never puts the cursor in the first field
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(true), []);
  const set = (change: Partial<HoursForm>) => setForm((now) => ({ ...now, ...change }));

  const problem = hoursProblem(form, visit);
  const length = (toMinutes(form.to) ?? 0) - (toMinutes(form.from) ?? 0);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setTried(true);
    if (problem) return;
    setSaving(true);
    const data = {
      visitDate: form.date,
      timeIn: form.from || undefined,
      timeOut: form.to || undefined,
      // Sent even when empty, so a note can be cleared
      description: form.text.trim(),
    };
    try {
      const saved = visit ? await visitLogService.updateVisitLog(visit.id!, data) : await visitLogService.addVisitLog(form.stepId, data);
      showSuccess(visit ? 'Hours changed' : 'Hours added');
      onSaved(form, saved.data?.id);
    } catch (error) {
      showError(extractErrorMessage(error, "The hours weren't saved. Try again."));
      setSaving(false);
    }
  };

  return (
    <SidePanel open={shown} title={visit ? 'Change hours' : 'Add hours'} onClose={() => !saving && onClose()}>
      <S.Form onSubmit={save} noValidate>
        {visit ? (
          <S.FormFoot>
            {personName}, {stepName}
          </S.FormFoot>
        ) : (
          <Label>
            Step
            <Field as="select" value={form.stepId} onChange={(e: React.ChangeEvent<HTMLInputElement>) => set({ stepId: Number(e.target.value) })}>
              {steps.map((step) => (
                <option key={step.value} value={step.value}>
                  {step.label}
                </option>
              ))}
            </Field>
          </Label>
        )}
        <Label>
          Day
          <Field type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </Label>
        <S.Times>
          <Label>
            Start
            <Field type="time" data-autofocus value={form.from} onChange={(e) => set({ from: e.target.value })} />
          </Label>
          <Label>
            Finish
            <Field type="time" value={form.to} onChange={(e) => set({ to: e.target.value })} />
          </Label>
        </S.Times>
        <Label>
          What was done
          <TextField value={form.text} onChange={(e) => set({ text: e.target.value })} placeholder="For example: set up two dryers" />
        </Label>
        <S.FormFoot>
          {length > 0 && <strong>{shortHours(length)}</strong>}
          {tried && problem ? <span role="alert">{problem}</span> : !visit && 'These hours are saved under your name. Workers add their own in the app.'}
        </S.FormFoot>
        <Row>
          <MainButton type="submit" aria-disabled={saving}>
            {saving ? 'Saving' : visit ? 'Save' : 'Add hours'}
          </MainButton>
          <QuietButton type="button" disabled={saving} onClick={onClose}>
            Cancel
          </QuietButton>
        </Row>
      </S.Form>
    </SidePanel>
  );
};
