import { copyToClipboard } from './clipboard';

/** Opens the phone's own window for sending. On a computer that window is slow and often empty, so there it is copied. */
export const sendText = async (text: string): Promise<'sent' | 'stopped' | 'copied' | 'failed'> => {
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return 'sent';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return 'stopped';
    }
  }
  return (await copyToClipboard(text)) ? 'copied' : 'failed';
};
