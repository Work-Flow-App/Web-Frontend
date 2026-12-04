/**
 * Job templates' custom-field system has no dedicated "Phone" field type on the
 * backend (`workflow-api/api.ts`'s jobFieldType enum is TEXT/NUMBER/DATE/BOOLEAN/
 * DROPDOWN/JSON/REFERENCE). This module piggybacks a virtual PHONE type on top of
 * TEXT, using a sentinel in the field's `options` string to mark which TEXT fields
 * are phone/telephone fields.
 */

export const PHONE_FIELD_MARKER = '__PHONE__';

export function isPhoneField(field?: { jobFieldType?: string; options?: string } | null): boolean {
  return !!field && field.jobFieldType === 'TEXT' && field.options === PHONE_FIELD_MARKER;
}
