import { useCallback, useState } from 'react';

const KEY = 'workfloow.forms.everyJob';

const read = (): Set<number> => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((id): id is number => typeof id === 'number') : []);
  } catch {
    return new Set();
  }
};

/** Which forms every job should have. The API has nowhere to keep this yet, so only this browser remembers. */
export const useNeededForms = () => {
  const [needed, setNeeded] = useState<ReadonlySet<number>>(read);
  const toggle = useCallback((root: number) => {
    setNeeded((before) => {
      const next = new Set(before);
      if (!next.delete(root)) next.add(root);
      try {
        localStorage.setItem(KEY, JSON.stringify([...next]));
      } catch {
        // Storage is full or blocked: it lasts until the page is reloaded
      }
      return next;
    });
  }, []);
  return { needed, toggle };
};
