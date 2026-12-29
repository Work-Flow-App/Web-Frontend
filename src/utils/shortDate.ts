/** 5 Dec 2026. Read the same way everywhere, unlike 12/5/2026. */
export const shortDate = (value?: string | null): string => {
  if (!value) return '—';
  // A bare day has no time zone, so it must not slip to the day before
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
