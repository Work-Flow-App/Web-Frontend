// Calls the Gemini API straight from the browser, so the key ships in the JS bundle and anyone can copy it.
// Google only allows paid use (a Cloud project with billing) in apps offered to people in the UK, EEA or
// Switzerland, so in Google Cloud restrict the key to the Generative Language API and the app's websites,
// and cap its daily quota so a copied key can't run up a large bill.
// Move these calls behind the backend once there are endpoints for them.
// On paid use Google doesn't use prompts or responses to improve its products (see ai.google.dev/gemini-api/terms).
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

export const isGeminiAvailable = Boolean(apiKey);

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// Gemini is sometimes briefly overloaded; one retry after a pause usually gets through.
const RETRY_STATUSES = new Set([500, 502, 503, 504]);
const RETRY_DELAY_MS = 1_000;

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } }
  /** A public or signed https URL that Google fetches itself. */
  | { fileData: { fileUri: string; mimeType?: string } };

export interface GenerateJsonRequest {
  model: string;
  system: string;
  parts: GeminiPart[];
  /** JSON Schema the reply must match. */
  schema: object;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  /** Includes the tokens the model spends thinking. */
  maxOutputTokens: number;
  /** Shown to the user when the call fails for a reason they can't act on. */
  failureMessage: string;
  signal?: AbortSignal;
  /** Per attempt. @default 30_000 */
  timeoutMs?: number;
}

/** A failed Gemini call. Its message can be shown to the user. */
export class GeminiError extends Error {
  override name = 'GeminiError';
}

interface GenerateContentResponse {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}

interface GeminiErrorBody {
  error?: { status?: string; message?: string; details?: { reason?: string }[] };
}

const errorMessageFor = (status: number, body: GeminiErrorBody, fallback: string) => {
  const keyRejected = body.error?.details?.some((d) => d.reason === 'API_KEY_INVALID');
  if (keyRejected || status === 401 || status === 403) return 'The AI service is not set up correctly (API key rejected).';
  if (status === 429) return 'The AI usage limit has been reached. Try again shortly.';
  if (status >= 500) return 'The AI service is busy. Try again in a minute.';
  return fallback;
};

const pause = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true }
    );
  });

/** One request, aborted by `signal` or after `timeoutMs`. */
const post = async (url: string, body: unknown, timeoutMs: number, signal?: AbortSignal) => {
  // The caller may have cancelled while the request was being prepared (e.g. shrinking photos).
  signal?.throwIfAborted();
  const controller = new AbortController();
  const onAbort = () => controller.abort(signal?.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = window.setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey ?? '' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const json: unknown = await response.json().catch(() => ({}));
    return { status: response.status, ok: response.ok, json };
  } catch (error) {
    if (signal?.aborted) throw signal.reason ?? error;
    if (controller.signal.aborted) throw new GeminiError('The AI service took too long to respond. Try again.');
    console.error('Gemini request failed:', error);
    throw new GeminiError("Couldn't reach the AI service. Check your connection.");
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
};

/**
 * Asks a Gemini model for a JSON reply matching `schema` and returns the reply text, still unparsed.
 * Rejects with a GeminiError whose message can be shown to the user, or with the abort reason if `signal` aborts.
 */
export async function generateJson({
  model,
  system,
  parts,
  schema,
  thinkingLevel,
  maxOutputTokens,
  failureMessage,
  signal,
  timeoutMs = 30_000,
}: GenerateJsonRequest): Promise<string> {
  if (!apiKey) throw new GeminiError('AI features are not available.');

  const url = `${API_BASE}/${model}:generateContent`;
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseJsonSchema: schema,
      maxOutputTokens,
      ...(thinkingLevel && { thinkingConfig: { thinkingLevel } }),
    },
  };

  let result = await post(url, body, timeoutMs, signal);
  if (RETRY_STATUSES.has(result.status)) {
    await pause(RETRY_DELAY_MS, signal);
    result = await post(url, body, timeoutMs, signal);
  }

  if (!result.ok) {
    const errorBody = result.json as GeminiErrorBody;
    console.error(`Gemini ${model} returned ${result.status}:`, errorBody.error ?? errorBody);
    throw new GeminiError(errorMessageFor(result.status, errorBody, failureMessage));
  }

  const response = result.json as GenerateContentResponse;
  const candidate = response.candidates?.[0];
  const text = candidate?.content?.parts
    ?.filter((part) => !part.thought)
    .map((part) => part.text ?? '')
    .join('');
  if (!text) {
    console.error('Gemini returned no text:', response.promptFeedback?.blockReason ?? candidate?.finishReason, response);
    throw new GeminiError(failureMessage);
  }
  return text;
}
