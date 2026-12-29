import { FormFieldDtoRoleTargetEnum as Who, FormFieldDtoTypeEnum as Kind } from '../../../../services/api';
import type { FormFieldDto, FormTemplateRequest } from '../../../../services/api';

/** One question while it is being edited. */
export interface Question {
  key: string;
  /** The API's own name for it. Kept when the wording changes, so details can still fill themselves in */
  name?: string;
  text: string;
  help: string;
  kind: Kind;
  who: Who;
  needed: boolean;
  choices: string[];
}

export const KINDS: { kind: Kind; label: string }[] = [
  { kind: Kind.Boolean, label: 'Yes or no' },
  { kind: Kind.Text, label: 'Short answer' },
  { kind: Kind.TextArea, label: 'Long answer' },
  { kind: Kind.File, label: 'Photo, file or signature' },
  { kind: Kind.Date, label: 'Date' },
  { kind: Kind.Checkbox, label: 'Tick box' },
  { kind: Kind.Dropdown, label: 'Pick one' },
  { kind: Kind.MultiSelect, label: 'Pick several' },
];
export const WHO: { who: Who; label: string; short: string }[] = [
  { who: Who.Worker, label: 'The worker', short: 'Worker answers' },
  { who: Who.Company, label: 'You, the office', short: 'You answer' },
  { who: Who.Both, label: 'Either', short: 'Either answers' },
];
export const kindLabel = (kind: Kind) => KINDS.find((k) => k.kind === kind)?.label ?? 'Heading';
export const hasChoices = (kind: Kind) => kind === Kind.Dropdown || kind === Kind.MultiSelect;
export const isHeading = (question: Question) => question.kind === Kind.Section;

export const MOST_LETTERS = 150;
export const MOST_ABOUT = 500;

let made = 0;
export const newQuestion = (more: Partial<Question> = {}): Question => ({
  key: `q${(made += 1)}`,
  text: '',
  help: '',
  kind: Kind.Boolean,
  who: Who.Worker,
  needed: false,
  choices: [],
  ...more,
});

const splitChoices = (options?: string) => (options ?? '').split(',').map((choice) => choice.trim()).filter(Boolean);

export const toQuestions = (template: FormTemplateRequest): Question[] =>
  [...(template.fields ?? [])]
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    .map((field) =>
      newQuestion({
        name: field.name,
        text: field.label ?? '',
        help: field.description ?? '',
        kind: field.type ?? Kind.Text,
        who: field.roleTarget ?? Who.Both,
        needed: field.required ?? false,
        choices: splitChoices(field.options),
      })
    );

const nameFor = (text: string, index: number) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || `question_${index + 1}`;

export const toFields = (questions: Question[]): FormFieldDto[] =>
  questions.map((question, index) => {
    const heading = isHeading(question);
    const text = question.text.trim();
    return {
      name: question.name || nameFor(text, index),
      label: text,
      description: question.help.trim() || undefined,
      type: question.kind,
      roleTarget: heading ? Who.Both : question.who,
      required: !heading && question.needed,
      options: hasChoices(question.kind) ? question.choices.map((c) => c.trim()).filter(Boolean).join(', ') : undefined,
      orderIndex: index,
    };
  });

/** What still has to be put right in a question, in plain words. */
export const problemIn = (question: Question): string | null => {
  if (!question.text.trim()) return isHeading(question) ? 'Write the heading, or remove it.' : 'Write the question, or remove it.';
  if (!hasChoices(question.kind)) return null;
  const choices = question.choices.map((c) => c.trim()).filter(Boolean);
  if (choices.length < 2) return 'Add at least two choices.';
  // Choices are saved in one line with commas between them
  if (choices.some((c) => c.includes(','))) return 'Leave commas out of the choices.';
  if (new Set(choices.map((c) => c.toLowerCase())).size < choices.length) return 'Two choices are the same.';
  return null;
};

/** What would be saved, to tell whether anything changed. */
export const fingerprint = (name: string, about: string, questions: Question[]) => JSON.stringify([name.trim(), about.trim(), toFields(questions)]);

// ── Ready-made pieces ────────────────────────────────────────────────────────

export const checkedByQuestion = () => newQuestion({ text: 'Checked by', help: 'The office fills this in when the form is back.', kind: Kind.Text, who: Who.Company });
export const hasCheckedBy = (questions: Question[]) => questions.some((q) => q.who !== Who.Worker && !isHeading(q) && /^\s*checked by\b/i.test(q.text));

export const customerQuestions = () =>
  [
    ['Customer name', 'customer_name'],
    ['Job address', 'job_address'],
    ['Customer phone', 'customer_phone'],
  ].map(([text, name]) => newQuestion({ text, name, kind: Kind.Text, who: Who.Company }));
export const hasCustomer = (questions: Question[]) => questions.some((q) => q.name === 'customer_name');

/** Every version of a form, newest first. The API links each version to the very first one. */
export const versionsOf = (templates: FormTemplateRequest[], template: FormTemplateRequest) => {
  const first = template.parentTemplateId ?? template.id;
  return templates.filter((t) => t.id === first || t.parentTemplateId === first).sort((a, b) => (b.version ?? 0) - (a.version ?? 0));
};
