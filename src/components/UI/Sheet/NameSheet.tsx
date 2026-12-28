import React, { useId, useState } from 'react';
import { Sheet } from './Sheet';
import { Action, Field, Hint, Inside, Save, SheetHead, TextBox } from './Sheet.styles';

interface NameSheetProps {
  title: string;
  question: string;
  name?: string;
  placeholder?: string;
  longest: number;
  /** Why this name can't be used. An empty one is already looked after. */
  problemWith?: (name: string) => string;
  /** Asks for a short note too */
  note?: { now: string; question: string; placeholder: string; longest: number };
  hint?: string;
  saveLabel?: string;
  /** Resolves to true when it was saved */
  onSave: (name: string, note: string) => Promise<boolean>;
  onClose: () => void;
}

/** Give something a name, or change the name it has. */
export const NameSheet: React.FC<NameSheetProps> = ({ title, question, name: now = '', placeholder, longest, problemWith, note: noteBox, hint, saveLabel = 'Save', onSave, onClose }) => {
  const id = useId();
  const [name, setName] = useState(now);
  const [note, setNote] = useState(noteBox?.now ?? '');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const problem = name.trim() ? (problemWith?.(name) ?? '') : 'Give it a name first.';

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (problem) return setTried(true);
    setBusy(true);
    const saved = await onSave(name.trim(), note.trim());
    setBusy(false);
    if (saved) onClose();
  };

  return (
    <Sheet open labelledBy={id} width={560} onClose={() => !busy && onClose()}>
      <Inside>
        <form onSubmit={(event) => void save(event)}>
          <SheetHead>
            <h2 id={id}>{title}</h2>
          </SheetHead>
          <Field>
            <span>{question}</span>
            <TextBox autoFocus error={tried && Boolean(problem)} placeholder={placeholder} value={name} onChange={(event) => setName(event.target.value)} inputProps={{ maxLength: longest }} />
            {tried && problem && <em>{problem}</em>}
          </Field>
          {noteBox && (
            <Field>
              <span>{noteBox.question}</span>
              <TextBox placeholder={noteBox.placeholder} value={note} onChange={(event) => setNote(event.target.value)} inputProps={{ maxLength: noteBox.longest }} />
            </Field>
          )}
          {hint && <Hint>{hint}</Hint>}
          <Save>
            <Action type="submit" $look="lime" disabled={busy}>
              {busy ? 'Saving…' : saveLabel}
            </Action>
            <Action type="button" disabled={busy} onClick={onClose}>
              Cancel
            </Action>
          </Save>
        </form>
      </Inside>
    </Sheet>
  );
};
