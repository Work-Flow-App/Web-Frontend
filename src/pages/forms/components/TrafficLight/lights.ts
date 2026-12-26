import { FormFieldDtoRoleTargetEnum, FormFieldDtoTypeEnum } from '../../../../services/api';
import type { FormFieldValueResponse, FormSubmissionResponse } from '../../../../services/api';
import { extractFieldValue } from '../../../../utils/fieldValueHelper';
import { formatFieldValueDisplay } from '../../utils/formFieldRender';

/** Red: a finished form with a "No". Yellow: not finished yet. Green: finished. */
export type Light = 'look' | 'wait' | 'done';

const FINISHED = ['SUBMITTED', 'COMPLETED'];

export const isQuestion = (value: FormFieldValueResponse) => value.fieldType !== FormFieldDtoTypeEnum.Section;
export const isAnswered = (value: FormFieldValueResponse) => {
  if (value.fileUrl) return true;
  const raw = extractFieldValue(value.value);
  return raw !== '' && raw !== '[]';
};

export const questionOf = (value: FormFieldValueResponse) => value.fieldLabel || value.fieldName || 'Question';
export const titleOf = (form: FormSubmissionResponse) => form.title || form.templateName || 'Form';

/** Yes / No questions someone answered "No". */
export const problemsOf = (form: FormSubmissionResponse) =>
  (form.values ?? []).filter((v) => v.fieldType === FormFieldDtoTypeEnum.Boolean && extractFieldValue(v.value) === 'false');

/** The office's own "Checked by" question, which is where a check is saved for the whole company. */
export const checkedByField = (form: FormSubmissionResponse) =>
  (form.values ?? []).find(
    (v) =>
      v.roleTarget !== FormFieldDtoRoleTargetEnum.Worker &&
      (v.fieldType === FormFieldDtoTypeEnum.Text || v.fieldType === FormFieldDtoTypeEnum.TextArea) &&
      /^\s*checked by\b/i.test(questionOf(v))
  );

export const isChecked = (form: FormSubmissionResponse, checkedHere: ReadonlySet<number>) => {
  const field = checkedByField(form);
  return (field !== undefined && isAnswered(field)) || (form.id !== undefined && checkedHere.has(form.id));
};

export const lightOf = (form: FormSubmissionResponse, checkedHere: ReadonlySet<number>): Light => {
  if (!isFinished(form)) return 'wait';
  return problemsOf(form).length > 0 && !isChecked(form, checkedHere) ? 'look' : 'done';
};

/** Newest first in each colour. The API sends no dates for forms, but later forms have higher ids. */
export const sortIntoLights = (forms: FormSubmissionResponse[], checkedHere: ReadonlySet<number>) => {
  const lights: Record<Light, FormSubmissionResponse[]> = { look: [], wait: [], done: [] };
  [...forms].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).forEach((form) => lights[lightOf(form, checkedHere)].push(form));
  return lights;
};

export const progressOf = (form: FormSubmissionResponse) => {
  const questions = (form.values ?? []).filter(isQuestion);
  return { answered: questions.filter(isAnswered).length, total: questions.length };
};

/** A few other answers to show beside a "No": what was written first, then the rest. */
export const otherAnswers = (form: FormSubmissionResponse, most = 3) => {
  const problems = new Set(problemsOf(form));
  const written = (v: FormFieldValueResponse) => (v.fieldType === FormFieldDtoTypeEnum.Text || v.fieldType === FormFieldDtoTypeEnum.TextArea ? 0 : 1);
  return (form.values ?? [])
    .filter((v) => isQuestion(v) && v.fieldType !== FormFieldDtoTypeEnum.File && !problems.has(v) && isAnswered(v))
    .sort((a, b) => written(a) - written(b))
    .slice(0, most)
    .map((v) => ({ question: questionOf(v), answer: formatFieldValueDisplay(v) }));
};

/** Required questions only the office can answer. The API refuses to send a form while any are empty. */
export const officeQuestionsLeft = (form: FormSubmissionResponse) =>
  (form.values ?? []).filter((v) => isQuestion(v) && v.required && v.roleTarget === FormFieldDtoRoleTargetEnum.Company && !isAnswered(v)).length;

export const isFinished = (form: FormSubmissionResponse) => FINISHED.includes((form.status ?? '').toUpperCase());
export const firstNameOf = (name?: string) => name?.trim().split(/\s+/)[0] || 'Someone';

/** What happened, in one sentence, for the top of a form's page. */
export const sentenceOf = (form: FormSubmissionResponse, checkedHere: ReadonlySet<number>) => {
  const who = firstNameOf(form.workerName);
  if (isFinished(form)) {
    const problems = problemsOf(form);
    if (problems.length === 0) return `${who} finished this form.`;
    if (isChecked(form, checkedHere)) return `${who} answered no. It has been checked.`;
    return problems.length === 1 ? `${who} answered no.` : `${who} answered no to ${problems.length} questions.`;
  }
  switch ((form.status ?? '').toUpperCase()) {
    case 'SENT':
      return `${who} has not started yet.`;
    case 'IN_PROGRESS':
      return `${who} is filling this in.`;
    default: {
      const left = officeQuestionsLeft(form);
      if (left > 0) return `Answer your ${left === 1 ? 'question' : `${left} questions`} first.`;
      return form.workerId ? `Ready to send to ${who}.` : 'Who should fill this in?';
    }
  }
};

/** The steps a form goes through, and how many it has reached. "Checked" is only there when something needs checking. */
export const stepsOf = (form: FormSubmissionResponse, checkedHere: ReadonlySet<number>) => {
  const needsCheck = problemsOf(form).length > 0 || checkedByField(form) !== undefined;
  const names = ['Sent', 'Filling in', 'Back', ...(needsCheck ? ['Checked'] : [])];
  if (isFinished(form)) return { names, reached: isChecked(form, checkedHere) ? names.length : 3 };
  const reached = { SENT: 1, IN_PROGRESS: 2 }[(form.status ?? '').toUpperCase()] ?? 0;
  return { names, reached };
};

/**
 * Whether the office may answer a question now. Its own questions stay open even after the worker is
 * done. A question for either of them closes once the form is back, unless nobody answered it.
 */
export const officeCanAnswer = (form: FormSubmissionResponse, value: FormFieldValueResponse) => {
  if (value.fieldId === undefined || !isQuestion(value) || value.roleTarget === FormFieldDtoRoleTargetEnum.Worker) return false;
  return value.roleTarget === FormFieldDtoRoleTargetEnum.Company || !isFinished(form) || !isAnswered(value);
};

const matches = (form: FormSubmissionResponse, words: string[]) => {
  const text = [titleOf(form), form.templateName, form.workerName, form.jobRef !== undefined && form.jobRef !== null ? `job ${form.jobRef}` : 'no job']
    .join(' ')
    .toLowerCase();
  return words.every((word) => text.includes(word));
};

export const searchForms = (forms: FormSubmissionResponse[], text: string) => {
  const words = text.toLowerCase().split(/[\s,#]+/).filter(Boolean);
  return words.length ? forms.filter((form) => matches(form, words)) : forms;
};
