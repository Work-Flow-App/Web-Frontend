import React, { useId, useState } from 'react';
import { Switch } from '@mui/material';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Action, Field, Inside, Label, Save, SheetHead, TextBox } from '../../../assets/components/Equipment/Equipment.styles';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { cleanChoice, KINDS, LONGEST_LABEL, sameName, type Box, type NewBox } from './boxes';
import { KindIcon } from './KindIcon';
import * as S from './JobForm.styles';

interface BoxSheetProps {
  /** With an id it's being changed, without one it's new */
  box: NewBox | Box;
  /** Names of the other boxes */
  others: string[];
  first?: boolean;
  last?: boolean;
  busy: boolean;
  onSave: (box: NewBox) => void;
  onMove?: (by: -1 | 1) => void;
  onTakeOff?: () => void;
  onClose: () => void;
}

/** Everything about one box: its name, what goes in it, and whether it can be left empty. */
export const BoxSheet: React.FC<BoxSheetProps> = ({ box, others, first, last, busy, onSave, onMove, onTakeOff, onClose }) => {
  const id = useId();
  const isNew = !('id' in box);
  const [label, setLabel] = useState(box.label);
  const [kind, setKind] = useState(box.kind);
  const [choices, setChoices] = useState(box.choices ?? []);
  const [choice, setChoice] = useState('');
  const [must, setMust] = useState(Boolean(box.must));
  const [tried, setTried] = useState(false);

  // What's typed but not added yet counts too
  const typed = cleanChoice(choice);
  const allChoices = typed && !choices.some((one) => sameName(one, typed)) ? [...choices, typed] : choices;
  const nameProblem = !label.trim() ? 'Give it a name first.' : others.some((name) => sameName(name, label)) ? 'Another box has this name.' : '';
  const choicesProblem = kind === 'list' && allChoices.length === 0 ? 'Add at least one choice.' : '';

  const addChoice = () => {
    setChoices(allChoices);
    setChoice('');
  };
  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (nameProblem || choicesProblem) return setTried(true);
    onSave({ label: label.trim(), kind, choices: kind === 'list' ? allChoices : [], must });
  };

  return (
    <Sheet open labelledBy={id} width={600} onClose={() => !busy && onClose()}>
      <Inside>
        <form onSubmit={save}>
          <SheetHead>
            <h2 id={id}>{isNew ? 'New box' : 'Change this box'}</h2>
          </SheetHead>
          <Field>
            <span>Name</span>
            <TextBox error={tried && Boolean(nameProblem)} value={label} onChange={(event) => setLabel(event.target.value)} inputProps={{ maxLength: LONGEST_LABEL }} />
            {tried && nameProblem && <em>{nameProblem}</em>}
          </Field>

          <Label id={`${id}-kind`}>What goes in it?</Label>
          <S.Kinds role="group" aria-labelledby={`${id}-kind`}>
            {KINDS.map((one) => (
              <S.KindPick key={one.kind} type="button" $on={one.kind === kind} aria-pressed={one.kind === kind} onClick={() => setKind(one.kind)}>
                <KindIcon kind={one.kind} />
                {one.name}
              </S.KindPick>
            ))}
          </S.Kinds>
          {!isNew && kind !== box.kind && <S.Note>Jobs that already have an answer in this box may not show it any more.</S.Note>}

          {kind === 'list' && (
            <>
              <Label>Choices</Label>
              <S.Chips>
                {choices.map((one) => (
                  <S.ChoiceTag key={one}>
                    {one}
                    <button type="button" aria-label={`Remove ${one}`} onClick={() => setChoices(choices.filter((other) => other !== one))}>
                      <CloseRoundedIcon />
                    </button>
                  </S.ChoiceTag>
                ))}
              </S.Chips>
              <S.Write as="div">
                <TextBox
                  autoFocus={isNew}
                  error={tried && Boolean(choicesProblem)}
                  placeholder="Add a choice"
                  value={choice}
                  onChange={(event) => setChoice(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' || !typed) return;
                    event.preventDefault();
                    addChoice();
                  }}
                  inputProps={{ 'aria-label': 'Add a choice', maxLength: 80 }}
                />
                <Action type="button" disabled={!typed} onClick={addChoice}>
                  Add
                </Action>
              </S.Write>
              {tried && choicesProblem && <S.Says $wrong>{choicesProblem}</S.Says>}
            </>
          )}

          <S.Must>
            <span>
              <b>Must be filled in</b>
              Nobody can create the job without it
            </span>
            <Switch checked={must} onChange={(event) => setMust(event.target.checked)} inputProps={{ 'aria-label': 'Must be filled in' }} />
          </S.Must>

          {!isNew && (
            <S.Tools>
              <Action type="button" disabled={busy || first} onClick={() => onMove?.(-1)}>
                <ArrowUpwardRoundedIcon /> Move up
              </Action>
              <Action type="button" disabled={busy || last} onClick={() => onMove?.(1)}>
                <ArrowDownwardRoundedIcon /> Move down
              </Action>
              <Action type="button" className="danger" disabled={busy} onClick={onTakeOff}>
                Take it off
              </Action>
            </S.Tools>
          )}
          <Save>
            <Action type="submit" $look="lime" disabled={busy}>
              {isNew ? 'Add to the form' : 'Save'}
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
