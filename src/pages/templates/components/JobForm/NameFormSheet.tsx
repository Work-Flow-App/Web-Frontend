import React, { useId, useState } from 'react';
import { Action, Field, Inside, Save, SheetHead, TextBox } from '../../../assets/components/Equipment/Equipment.styles';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { LONGEST_LABEL, sameName } from './boxes';

interface NameFormSheetProps {
  now: string;
  /** Two forms can't have the same name */
  others: string[];
  /** Resolves to true when it was saved */
  onSave: (name: string) => Promise<boolean>;
  onClose: () => void;
}

export const NameFormSheet: React.FC<NameFormSheetProps> = ({ now, others, onSave, onClose }) => {
  const id = useId();
  const [name, setName] = useState(now);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const problem = !name.trim() ? 'Give it a name first.' : others.some((other) => sameName(other, name)) ? 'Another form has this name.' : '';

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (problem) return setTried(true);
    setBusy(true);
    const saved = await onSave(name.trim());
    setBusy(false);
    if (saved) onClose();
  };

  return (
    <Sheet open labelledBy={id} width={520} onClose={() => !busy && onClose()}>
      <Inside>
        <form onSubmit={(event) => void save(event)}>
          <SheetHead>
            <h2 id={id}>Name of the form</h2>
          </SheetHead>
          <Field>
            <span>What kind of job is it for?</span>
            <TextBox autoFocus error={tried && Boolean(problem)} value={name} onChange={(event) => setName(event.target.value)} inputProps={{ maxLength: LONGEST_LABEL }} />
            {tried && problem && <em>{problem}</em>}
          </Field>
          <Save>
            <Action type="submit" $look="lime" disabled={busy}>
              {busy ? 'Saving…' : 'Save'}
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
