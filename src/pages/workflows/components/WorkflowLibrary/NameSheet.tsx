import React, { useId, useState } from 'react';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { Field, Inside, Save, SheetHead, TextBox, Action } from '../../../assets/components/Equipment/Equipment.styles';

const LONGEST_NAME = 150;
const LONGEST_NOTE = 255;

interface NameSheetProps {
  /** The one being renamed. Nothing: it's a new one. */
  now?: { name: string; note: string };
  /** Resolves to true when it was saved */
  onSave: (name: string, note: string) => Promise<boolean>;
  onClose: () => void;
}

/** Name a new workflow, or change the name and note of one. */
export const NameSheet: React.FC<NameSheetProps> = ({ now, onSave, onClose }) => {
  const id = useId();
  const [name, setName] = useState(now?.name ?? '');
  const [note, setNote] = useState(now?.note ?? '');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!name.trim()) return setMissing(true);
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
            <h2 id={id}>{now ? 'Name and note' : 'New workflow'}</h2>
          </SheetHead>
          <Field>
            <span>What kind of job is it for?</span>
            <TextBox autoFocus error={missing && !name.trim()} placeholder="Boiler service" value={name} onChange={(event) => setName(event.target.value)} inputProps={{ maxLength: LONGEST_NAME }} />
            {missing && !name.trim() && <em>Give it a name first.</em>}
          </Field>
          <Field>
            <span>A short note, if you like</span>
            <TextBox placeholder="Once a year" value={note} onChange={(event) => setNote(event.target.value)} inputProps={{ maxLength: LONGEST_NOTE }} />
          </Field>
          {!now && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, fontWeight: 600 }}>You add the steps on the next page, or pick ready-made ones.</p>}
          <Save>
            <Action type="submit" $look="lime" disabled={busy}>
              {busy ? 'Saving…' : now ? 'Save' : 'Next, add the steps'}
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
