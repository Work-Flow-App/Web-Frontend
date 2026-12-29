import type { JobTemplateFieldCreateRequest, JobTemplateFieldResponse } from '../../../../services/api';
import { ADDRESS_FIELD_MARKER, isAddressField } from '../../../../utils/customAddressField';
import { PHONE_FIELD_MARKER, isPhoneField } from '../../../../utils/customPhoneField';

/** What goes in a box. The API calls phone a text and an address JSON, told apart by a marker. */
export type Kind = 'words' | 'phone' | 'number' | 'date' | 'yesno' | 'list' | 'address';

export interface NewBox {
  label: string;
  kind: Kind;
  /** The choices of a list */
  choices?: string[];
  must?: boolean;
}
export interface Box extends Required<NewBox> {
  id: number;
  field: JobTemplateFieldResponse;
}

export const LONGEST_LABEL = 150;

export const KINDS: { kind: Kind; name: string; about: string; empty: string }[] = [
  { kind: 'words', name: 'Words', about: 'Words', empty: 'Type here' },
  { kind: 'phone', name: 'Phone', about: 'A phone number', empty: 'Phone number' },
  { kind: 'number', name: 'Number', about: 'A number', empty: '0' },
  { kind: 'date', name: 'Date', about: 'A date', empty: 'Pick a day' },
  { kind: 'yesno', name: 'Yes or no', about: 'Yes or no', empty: '' },
  { kind: 'list', name: 'A list', about: 'Pick from a list', empty: '' },
  { kind: 'address', name: 'Address', about: 'An address', empty: 'Find the address' },
];
export const kindInfo = (kind: Kind) => KINDS.find((one) => one.kind === kind)!;

const API_TYPES: Record<Kind, JobTemplateFieldCreateRequest['jobFieldType']> = {
  words: 'TEXT',
  phone: 'TEXT',
  number: 'NUMBER',
  date: 'DATE',
  yesno: 'BOOLEAN',
  list: 'DROPDOWN',
  address: 'JSON',
};

const kindOf = (field: JobTemplateFieldResponse): Kind => {
  if (isAddressField(field)) return 'address';
  if (isPhoneField(field)) return 'phone';
  switch (field.jobFieldType) {
    case 'NUMBER':
      return 'number';
    case 'DATE':
      return 'date';
    case 'BOOLEAN':
      return 'yesno';
    case 'DROPDOWN':
      return 'list';
    default:
      return 'words';
  }
};

/** Choices are saved in one text with commas between, so a choice can't have a comma itself */
export const cleanChoice = (text: string) => text.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
const choicesIn = (options?: string | null) => (options ?? '').split(',').map((choice) => choice.trim()).filter(Boolean);

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The boxes of a form, in the order the API gives: the Add job page shows them in that order too */
export const boxesFrom = (fields: JobTemplateFieldResponse[]): Box[] =>
  fields
    .filter((field) => field.id != null)
    .map((field) => {
      const kind = kindOf(field);
      return { id: field.id!, label: field.label || field.name || '', kind, choices: kind === 'list' ? choicesIn(field.options) : [], must: Boolean(field.required), field };
    });

/** The API wants a second name with only plain letters. A name in another alphabet has none of those left. */
const plainName = (label: string) =>
  label
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/^_+$/, '') || 'box';

const optionsOf = ({ kind, choices = [] }: NewBox) => {
  if (kind === 'address') return ADDRESS_FIELD_MARKER;
  if (kind === 'phone') return PHONE_FIELD_MARKER;
  return kind === 'list' ? choices.join(', ') : '';
};

export const toRequest = (templateId: number, box: NewBox, place: number): JobTemplateFieldCreateRequest => ({
  templateId,
  name: plainName(box.label),
  label: box.label.trim(),
  jobFieldType: API_TYPES[box.kind],
  required: Boolean(box.must),
  options: optionsOf(box),
  orderIndex: place,
});

/**
 * The whole box is sent each time: the API forgets whatever is left out, its place too.
 * A box nobody changed the kind of keeps the exact type it was saved with.
 */
export const toUpdate = (templateId: number, was: Box, now: NewBox, place: number): JobTemplateFieldCreateRequest => ({
  ...toRequest(templateId, now, place),
  name: was.field.name || plainName(now.label),
  ...(was.kind === now.kind && now.kind !== 'list' ? { jobFieldType: was.field.jobFieldType as JobTemplateFieldCreateRequest['jobFieldType'], options: was.field.options ?? '' } : {}),
});

/** Which boxes have to be saved again to end up in this order */
export const placesToSave = (boxes: Box[]) => boxes.map((box, place) => ({ box, place })).filter(({ box, place }) => box.field.orderIndex !== place);

export const moved = (boxes: Box[], id: number, by: -1 | 1) => {
  const from = boxes.findIndex((box) => box.id === id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= boxes.length) return boxes;
  const next = [...boxes];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};

/** Boxes made in the old page have no place, and the database puts those after the ones that have. They need one before a new box can come last. */
export const someUnplaced = (boxes: Box[]) => boxes.some((box) => box.field.orderIndex == null);

/** After every other */
export const nextPlace = (boxes: Box[]) => boxes.reduce((most, box) => Math.max(most, box.field.orderIndex ?? -1), boxes.length - 1) + 1;

export const HANDY: NewBox[] = [
  { label: 'Access notes', kind: 'words' },
  { label: 'Gate code', kind: 'words' },
  { label: 'We have the keys', kind: 'yesno' },
  { label: 'Site contact phone', kind: 'phone' },
  { label: 'Order number', kind: 'words' },
  { label: 'Property type', kind: 'list', choices: ['House', 'Flat', 'Shop', 'Office'] },
  { label: 'Pets at home', kind: 'yesno' },
  { label: 'Parking', kind: 'words' },
  { label: 'Serial number', kind: 'words' },
  { label: 'Last service', kind: 'date' },
  { label: 'Warranty ends', kind: 'date' },
  { label: 'Insurance claim number', kind: 'words' },
];

const GUESSES: [RegExp, Kind][] = [
  [/\b(phone|mobile|telephone|landline)\b/, 'phone'],
  [/\b(address)$/, 'address'],
  [/\b(date|expires?|expiry|ends?|until|deadline|last service|due)\b/, 'date'],
  [/\b(how many|number of|how much|quantity|amount|count|total)\b/, 'number'],
  [/^(is|are|do|does|did|has|have|can|will|was|were)\b|\b(needed|required|turned off|included|allowed|urgent)$|\b(keys?|pets?)$/, 'yesno'],
  [/^(which|type of|kind of|how often)\b|\btype$/, 'list'],
];
/** A box from only its name: a ready-made one if it's known, or the likely kind. It can be changed after. */
export const boxNamed = (label: string): NewBox => {
  const name = label.replace(/\s+/g, ' ').trim();
  const known = HANDY.find((box) => sameName(box.label, name));
  if (known) return known;
  const words = name.toLowerCase().replace(/[?.!]+$/, '');
  return { label: name, kind: GUESSES.find(([says]) => says.test(words))?.[1] ?? 'words' };
};

/** Short boxes go two on a line. One that would be alone on its line gets all of it. */
export const widths = (boxes: { kind: Kind; choices?: string[] }[]): boolean[] => {
  const wide = boxes.map((box) => box.kind === 'list' || box.kind === 'address');
  let alone = -1;
  boxes.forEach((_, index) => {
    if (wide[index]) {
      if (alone >= 0) wide[alone] = true;
      alone = -1;
    } else alone = alone >= 0 ? -1 : index;
  });
  if (alone >= 0) wide[alone] = true;
  return wide;
};
