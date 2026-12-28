import type { FormSubmissionResponse, FormTemplateRequest, WorkerResponse } from '../../../../services/api';
import { isFinished, lightOf } from '../../../forms/components/TrafficLight/lights';
import { plural } from '../../../../utils/words';

/** All versions of a form share the first version's id. */
export const rootOf = (template: FormTemplateRequest) => template.parentTemplateId ?? template.id;

/** Forms that can be sent: the current version, with something to answer. */
export const sendable = (templates: FormTemplateRequest[]) => templates.filter((t) => !t.archived && (t.fields?.length ?? 0) > 0);

/** The forms this job was meant to have that it doesn't have yet. */
export const missingForms = (templates: FormTemplateRequest[], forms: FormSubmissionResponse[], needed: ReadonlySet<number>) => {
  const roots = new Map(templates.map((t) => [t.id, rootOf(t)]));
  const have = new Set(forms.map((f) => roots.get(f.templateId) ?? f.templateId));
  return sendable(templates).filter((t) => needed.has(rootOf(t)!) && !have.has(rootOf(t)));
};

/** One line that says where the job's forms stand, and what to do about it. */
export const summaryOf = (forms: FormSubmissionResponse[], missing: number, checkedHere: ReadonlySet<number>) => {
  const count = (n: number) => plural(n, 'form');
  const look = forms.filter((f) => lightOf(f, checkedHere) === 'look').length;
  const waiting = forms.filter((f) => !isFinished(f)).length;
  if (look > 0) return { title: `${count(look)} ${look === 1 ? 'needs' : 'need'} a look.`, hint: 'Tap the red circle to see what is wrong.', complete: false };
  if (missing > 0) return { title: `${count(missing)} still to send.`, hint: 'Tap a dashed circle, then tap a name.', complete: false };
  if (waiting > 0) return { title: `Waiting for ${count(waiting)}.`, hint: 'You get a notification when one comes back.', complete: false };
  if (forms.length > 0) return { title: 'All forms are in.', hint: 'Nothing left to do here.', complete: true };
  return { title: 'No forms on this job yet.', hint: 'Tap the dashed circle to send the first one.', complete: false };
};

/** People already working on the job come first. */
export const teamFirst = (workers: WorkerResponse[], assigned: number[] = []) => {
  const onJob = new Set(assigned);
  return workers.filter((w) => !w.archived).sort((a, b) => Number(onJob.has(b.id!)) - Number(onJob.has(a.id!)));
};
