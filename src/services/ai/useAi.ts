import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queries } from '../queries';
import { tidyText } from './aiApi';
import type { AiAudience } from './aiApi';

/** Whether the backend has AI switched on. False while loading or if the check fails, so AI buttons stay hidden. */
export function useAiEnabled(): boolean {
  const { data } = useQuery(queries.aiStatus());
  return data === true;
}

/** `onTidy` handler for VoiceInputSheet on a step, or undefined when AI is off (hides the button). */
export function useTidyTextHandler(stepId: number, audience: AiAudience) {
  const enabled = useAiEnabled();
  const handler = useCallback(
    (text: string, { signal }: { signal: AbortSignal }) => tidyText(stepId, text, { audience, signal }),
    [stepId, audience]
  );
  return enabled ? handler : undefined;
}
