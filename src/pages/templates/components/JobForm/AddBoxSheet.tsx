import React, { useId, useRef, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Action, Inside, Label, Save, SheetHead, TextBox } from '../../../assets/components/Equipment/Equipment.styles';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { boxNamed, HANDY, LONGEST_LABEL, sameName, type NewBox } from './boxes';
import * as S from './JobForm.styles';

interface AddBoxSheetProps {
  /** The names that are on the form now */
  there: string[];
  busy: boolean;
  /** Resolves to true when it was saved */
  onAdd: (box: NewBox) => Promise<boolean>;
  /** A list needs choices first */
  onNeedsChoices: (box: NewBox) => void;
  onClose: () => void;
}

/** Write the name of a new box or tap a ready-made one. It stays open, so a few can be added one after another. */
export const AddBoxSheet: React.FC<AddBoxSheetProps> = ({ there, busy, onAdd, onNeedsChoices, onClose }) => {
  const id = useId();
  const [text, setText] = useState('');
  const [added, setAdded] = useState<string[]>([]);
  const [says, setSays] = useState<{ text: string; wrong: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isThere = (label: string) => [...there, ...added].some((name) => sameName(name, label));
  // Ones that were there before this window opened aren't offered. Ones added now stay, with a tick.
  const [offered] = useState(() => HANDY.filter((box) => !there.some((name) => sameName(name, box.label))));

  const add = async (box: NewBox) => {
    if (busy) return;
    if (isThere(box.label)) return setSays({ text: `${box.label} is on your form already.`, wrong: true });
    if (box.kind === 'list' && !box.choices?.length) return onNeedsChoices(box);
    if (!(await onAdd(box))) return;
    setAdded((names) => [...names, box.label]);
    setSays({ text: `${box.label} is on your form. You’ll see it on every new job.`, wrong: false });
    setText('');
  };
  const write = (event: React.FormEvent) => {
    event.preventDefault();
    if (text.trim()) void add(boxNamed(text));
    else inputRef.current?.focus();
  };

  return (
    <Sheet open labelledBy={id} width={640} onClose={() => !busy && onClose()}>
      <Inside>
        <SheetHead>
          <h2 id={id}>What do you want to write down?</h2>
        </SheetHead>
        <S.Write onSubmit={write}>
          <TextBox
            autoFocus
            inputRef={inputRef}
            placeholder="For example, Gate code"
            value={text}
            onChange={(event) => setText(event.target.value)}
            inputProps={{ 'aria-label': 'What do you want to write down?', maxLength: LONGEST_LABEL }}
          />
          <Action type="submit" $look="lime" disabled={busy}>
            Add
          </Action>
        </S.Write>
        <S.Says role="status" $wrong={says?.wrong}>
          {says && !says.wrong && <CheckRoundedIcon />}
          {says?.text}
        </S.Says>
        {offered.length > 0 && (
          <>
            <Label>Or tap one</Label>
            <S.Chips>
              {offered.map((box) => {
                const on = isThere(box.label);
                return (
                  <S.Chip key={box.label} $on={on} disabled={on} onClick={() => void add(box)}>
                    {on && <CheckRoundedIcon />}
                    {box.label}
                  </S.Chip>
                );
              })}
            </S.Chips>
          </>
        )}
        <Save>
          <Action $look="ink" disabled={busy} onClick={onClose}>
            {added.length > 0 ? 'Done' : 'Close'}
          </Action>
        </Save>
      </Inside>
    </Sheet>
  );
};
