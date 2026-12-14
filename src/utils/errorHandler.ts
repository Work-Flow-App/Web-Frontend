/**
 * Error handler utility for extracting user-friendly error messages
 */

type ValidationErrors = Record<string, string> | string[];

interface ApiErrorResponse {
  // axios errors
  response?: {
    data?: {
      message?: string;
      code?: string;
      validationErrors?: ValidationErrors;
    };
  };
  message?: string;
  // errors from the fetch client (services/api/client.ts) carry them at the top level
  validationErrors?: ValidationErrors;
}

// Matches the upgrade prompt; the backend's text names the plan enum ("PROFESSIONAL")
export const PRO_FEATURE_MESSAGE = 'This is a Pro feature. Upgrade to the Professional plan to use it.';

// What the backend says when it refuses fields; the reasons are in validationErrors
const GENERIC_VALIDATION_MESSAGE = 'validation failed';

const validationReasons = (validationErrors?: ValidationErrors | null): string[] => {
  if (!validationErrors || typeof validationErrors !== 'object') return [];
  const reasons = Array.isArray(validationErrors) ? validationErrors : Object.values(validationErrors);
  return reasons.filter((reason): reason is string => typeof reason === 'string' && reason.trim() !== '');
};

/** The message plus each field's reason, one per line, without a bare "Validation failed" */
const withValidationReasons = (message: string, validationErrors?: ValidationErrors | null): string => {
  const reasons = [...new Set(validationReasons(validationErrors))].filter((reason) => reason !== message);
  if (reasons.length === 0) return message;
  if (message.trim().toLowerCase() === GENERIC_VALIDATION_MESSAGE) return reasons.join('\n');
  return `${message}\n${reasons.join('\n')}`;
};

/**
 * Extracts a user-friendly error message from various error types.
 * Handles API message, validationErrors, and generic Error instances.
 */
export const extractErrorMessage = (
  error: unknown,
  defaultMessage: string = 'An unexpected error occurred. Please try again.'
): string => {
  if (!error) return defaultMessage;

  if (typeof error === 'object') {
    const apiError = error as ApiErrorResponse;

    if (
      apiError.response &&
      typeof apiError.response === 'object' &&
      apiError.response.data &&
      typeof apiError.response.data === 'object'
    ) {
      const { message, code, validationErrors } = apiError.response.data;
      if (code === 'PLAN_UPGRADE_REQUIRED') return PRO_FEATURE_MESSAGE;
      const baseMessage = message || defaultMessage;

      if (validationReasons(validationErrors).length > 0) {
        return withValidationReasons(baseMessage, validationErrors);
      }

      if (typeof message === 'string') return message;
    }

    if ('message' in apiError && typeof apiError.message === 'string') {
      return withValidationReasons(apiError.message, apiError.validationErrors);
    }

    if (error instanceof Error) {
      return error.message;
    }
  }

  if (typeof error === 'string') return error;

  return defaultMessage;
};
