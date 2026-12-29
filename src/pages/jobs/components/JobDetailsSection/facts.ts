import type { JobResponse, JobTemplateFieldResponse } from '../../../../services/api';
import { formatAddressFieldValue, isAddressField } from '../../../../utils/customAddressField';
import { extractFieldValue } from '../../../../utils/fieldValueHelper';

/**
 * How a job template's own fields are shown: long answers as text to read, and the rest as tiles,
 * with the empty ones in their place so it's clear what the template asks for.
 */

const LONG_TEXT = 60;

const DAY = { day: 'numeric', month: 'short', year: 'numeric' } as const;

/** The day something happened, on the clock of whoever is looking */
export const showDay = (time: string): string => new Date(time).toLocaleDateString('en-GB', DAY);

/** "2026-12-02" as "2 Dec 2026", read as a plain date so it's the same day in every time zone */
export const showDate = (value?: string): string => {
  const [, y, m, d] = value?.match(/^(\d{4})-(\d{2})-(\d{2})/) ?? [];
  return y ? new Date(+y, +m - 1, +d).toLocaleDateString('en-GB', DAY) : (value ?? '');
};

export const rawAnswer = (job: JobResponse, field: JobTemplateFieldResponse): string => {
  const value = job.fieldValues?.[String(field.id)];
  return value === undefined || value === null ? '' : extractFieldValue(value);
};

export const answerText = (job: JobResponse, field: JobTemplateFieldResponse): string => {
  if (isAddressField(field)) return formatAddressFieldValue(job.fieldValues?.[String(field.id)]);
  const raw = rawAnswer(job, field);
  if (field.jobFieldType === 'DATE') return showDate(raw);
  if (raw && field.jobFieldType === 'BOOLEAN') return raw === 'true' ? 'Yes' : 'No';
  return raw.trim();
};

export const fieldName = (field: JobTemplateFieldResponse): string => field.label || field.name || 'No name';

export interface Fact {
  field: JobTemplateFieldResponse;
  text: string;
}

export function sortFacts(job: JobResponse, fields: JobTemplateFieldResponse[]) {
  const stories: Fact[] = [];
  /** Short answers and empty fields, in the template's order */
  const tiles: Fact[] = [];
  /** Empty, though the template says they're needed */
  const needed: JobTemplateFieldResponse[] = [];
  for (const field of [...fields].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))) {
    const text = answerText(job, field);
    if (!text && field.required) needed.push(field);
    (text.length > LONG_TEXT || text.includes('\n') ? stories : tiles).push({ field, text });
  }
  return { stories, tiles, needed };
}

/** Short facts are shown large; longer ones step down so they still fit */
export const factSize = (text: string): 'large' | 'medium' | 'wide' => (text.length <= 11 ? 'large' : text.length <= 24 ? 'medium' : 'wide');
