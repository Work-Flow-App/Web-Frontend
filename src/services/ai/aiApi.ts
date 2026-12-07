import axios from 'axios';
import { axiosInstance } from '../api/axiosConfig';
import { extractErrorMessage } from '../../utils/errorHandler';

// The AI calls go through the backend, which holds the Gemini key, applies the usage limits and checks the user can
// see the step. Company users and workers reach the same feature through different endpoints.
export type AiAudience = 'company' | 'worker';

const stepBase = (audience: AiAudience, stepId: number) =>
  audience === 'worker'
    ? `/api/v1/worker/job-workflow-steps/${stepId}/ai`
    : `/api/v1/job-workflow-steps/${stepId}/ai`;

// The backend waits up to 30 s (text) or 60 s (photos) for Gemini and retries once if it's briefly overloaded, so
// these leave room for both attempts.
const TIDY_TIMEOUT_MS = 70_000;
const DESCRIBE_TIMEOUT_MS = 130_000;

/** A failed AI call. Its message can be shown to the user. */
export class AiError extends Error {
  override name = 'AiError';
}

const toAiError = (error: unknown, fallback: string, signal?: AbortSignal): unknown => {
  if (signal?.aborted) return signal.reason ?? error;
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new AiError('The AI service took too long to respond. Try again.');
    }
    if (!error.response) return new AiError("Couldn't reach the AI service. Check your connection.");
  }
  return new AiError(extractErrorMessage(error, fallback));
};

/** Whether AI features are switched on for this environment. */
export async function getAiStatus(): Promise<boolean> {
  const { data } = await axiosInstance.get<{ enabled?: boolean }>('/api/v1/ai/status');
  return Boolean(data?.enabled);
}

export interface AiCallOptions {
  audience: AiAudience;
  signal?: AbortSignal;
}

/**
 * Cleans up dictated text for a step comment: punctuation, filler words, misheard trade terms, British English.
 * Rejects with an AiError whose message can be shown to the user, or with the abort reason if `signal` aborts.
 */
export async function tidyText(stepId: number, text: string, { audience, signal }: AiCallOptions): Promise<string> {
  try {
    const { data } = await axiosInstance.post<{ text?: string }>(
      `${stepBase(audience, stepId)}/tidy-text`,
      { text },
      { signal, timeout: TIDY_TIMEOUT_MS }
    );
    const tidied = data?.text?.trim();
    if (!tidied) throw new AiError("The AI couldn't tidy this text. Your text is unchanged.");
    return tidied;
  } catch (error) {
    if (error instanceof AiError) throw error;
    throw toAiError(error, 'AI tidy-up failed. Your text is unchanged.', signal);
  }
}

export interface WorkDescription {
  summary: string;
  completedWorks: string[];
}

/** A short summary, then the completed works as a bulleted list. */
export const formatDescription = ({ summary, completedWorks }: WorkDescription) =>
  [summary.trim(), completedWorks.map((item) => `• ${item}`).join('\n')].filter(Boolean).join('\n\n');

/**
 * Compares a step's before and after photos (both already uploaded as attachments on the step) and writes up the
 * work carried out. Rejects with an AiError whose message can be shown to the user, or with the abort reason.
 */
export async function describeWork(
  stepId: number,
  beforeAttachmentId: number,
  afterAttachmentId: number,
  { audience, signal }: AiCallOptions
): Promise<string> {
  const failed = "The AI couldn't summarise these photos. Try again or write it yourself.";
  try {
    const { data } = await axiosInstance.post<Partial<WorkDescription>>(
      `${stepBase(audience, stepId)}/describe-work`,
      { beforeAttachmentId, afterAttachmentId },
      { signal, timeout: DESCRIBE_TIMEOUT_MS }
    );
    const text = formatDescription({
      summary: typeof data?.summary === 'string' ? data.summary : '',
      completedWorks: Array.isArray(data?.completedWorks)
        ? data.completedWorks.filter((item): item is string => typeof item === 'string' && !!item.trim())
        : [],
    });
    if (!text) throw new AiError(failed);
    return text;
  } catch (error) {
    if (error instanceof AiError) throw error;
    throw toAiError(error, failed, signal);
  }
}
