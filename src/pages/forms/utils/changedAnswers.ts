import type { FormFieldValueDto, FormFieldValueResponse } from '../../../services/api';
import { FormFieldDtoTypeEnum } from '../../../services/api';
import { extractFieldValue } from '../../../utils/fieldValueHelper';
import { buildFieldDefaultValues, buildFieldValueDtos, fieldFormName } from './formFieldRender';

const TEXT_TYPES: (string | undefined)[] = [FormFieldDtoTypeEnum.Text, FormFieldDtoTypeEnum.TextArea];

/**
 * Only the answers that differ from what is saved. A worker may be filling in the same form on a
 * phone, so sending everything back could undo what they just wrote.
 */
export const changedAnswers = (values: FormFieldValueResponse[], data: Record<string, unknown>, editable: Set<number>): FormFieldValueDto[] => {
  const saved = buildFieldDefaultValues(values);
  const before = new Map(buildFieldValueDtos(values, saved, editable).map((dto) => [dto.fieldId, JSON.stringify(dto)]));
  const changed = buildFieldValueDtos(values, data, editable).filter((dto) => before.get(dto.fieldId) !== JSON.stringify(dto));
  const cleared = values
    .filter((v) => v.fieldId !== undefined && editable.has(v.fieldId) && TEXT_TYPES.includes(v.fieldType) && saved[fieldFormName(v.fieldId)] && data[fieldFormName(v.fieldId)] === '')
    .map((v) => ({ fieldId: v.fieldId, stringValue: '' }));
  return [...changed, ...cleared];
};

/** Required tick boxes nobody touched. The API wants a yes or no for these before a form can be sent. */
export const untouchedTicks = (values: FormFieldValueResponse[], changed: FormFieldValueDto[], editable: Set<number>): FormFieldValueDto[] =>
  values
    .filter(
      (v) =>
        v.fieldId !== undefined &&
        editable.has(v.fieldId) &&
        v.required &&
        v.fieldType === FormFieldDtoTypeEnum.Checkbox &&
        extractFieldValue(v.value) === '' &&
        !changed.some((dto) => dto.fieldId === v.fieldId)
    )
    .map((v) => ({ fieldId: v.fieldId, booleanValue: false }));
