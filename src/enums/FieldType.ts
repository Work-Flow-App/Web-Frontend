export const FieldType = {
  TEXT: 'TEXT',
  PHONE: 'PHONE',
  NUMBER: 'NUMBER',
  DATE: 'DATE',
  BOOLEAN: 'BOOLEAN',
  DROPDOWN: 'DROPDOWN',
  ADDRESS: 'ADDRESS',
} as const;

export type FieldType = typeof FieldType[keyof typeof FieldType];

export const FIELD_TYPE_OPTIONS = [
  { label: 'Text', value: FieldType.TEXT },
  { label: 'Phone or Telephone', value: FieldType.PHONE },
  { label: 'Number', value: FieldType.NUMBER },
  { label: 'Date', value: FieldType.DATE },
  { label: 'Boolean', value: FieldType.BOOLEAN },
  { label: 'Dropdown', value: FieldType.DROPDOWN },
  { label: 'Address', value: FieldType.ADDRESS },
];
