/** The HTTP status of a failed API call, if the server answered. */
export const httpStatusOf = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } } | null)?.response?.status;

/**
 * True when the server says the record isn't there for this user: it doesn't exist (404),
 * belongs to another company (403), or the id in the address isn't valid (400).
 */
export const isMissingRecordError = (error: unknown): boolean => {
  const status = httpStatusOf(error);
  return status === 404 || status === 403 || status === 400;
};
