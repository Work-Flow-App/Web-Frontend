import React, { useId, useRef, useState } from 'react';
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import type { StepCommentCreateRequestTypeEnum } from '../../../../../workflow-api';
import { PickMenu } from '../JobOverview/PickMenu';
import { joinNames } from '../JobOverview/jobRules';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { insertName, nameBeingTyped, namedIn, suggestFor, type Mentionable } from './mentions';
import { TYPE_NAMES, WRITABLE_TYPES } from './messages';
import * as S from './JobMessages.styles';
import { firstName } from '../../../../utils/words';

interface WriteMessageProps {
  steps: { value: number; label: string }[];
  stepId: number;
  onStep: (stepId: number) => void;
  /** Everyone who can be named with @, the ones on the step first */
  people: Mentionable[];
  type: StepCommentCreateRequestTypeEnum;
  onType: (type: StepCommentCreateRequestTypeEnum) => void;
  phone: boolean;
  /** Resolves false when it failed, so what was typed stays */
  onSend: (text: string) => Promise<boolean>;
  onFiles: (files: File[]) => void;
}

export const WriteMessage: React.FC<WriteMessageProps> = ({ steps, stepId, onStep, people, type, onType, phone, onSend, onFiles }) => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const [caret, setCaret] = useState(0);
  const [picked, setPicked] = useState(0);
  // The @ whose list was closed with Escape
  const [dismissed, setDismissed] = useState<number | null>(null);

  const typing = nameBeingTyped(text, caret);
  const open = typing !== null && typing.start !== dismissed && !sending;
  const found = open ? suggestFor(people, typing.word) : [];
  const at = Math.min(picked, found.length - 1);

  const write = (next: string, position: number) => {
    setText(next);
    setCaret(position);
    setPicked(0);
    setDismissed(null);
  };
  const focusAt = (position: number) => {
    // After React has put the new text in the box
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(position, position);
    });
  };
  const pick = (person: Mentionable) => {
    if (!typing) return;
    const next = insertName(text, typing.start, caret, person.username);
    write(next.text, next.caret);
    focusAt(next.caret);
  };
  const startName = () => {
    if (open) return setDismissed(typing.start);
    const before = text.slice(0, caret);
    const added = `${before && !/\s$/.test(before) ? ' ' : ''}@`;
    write(before + added + text.slice(caret), caret + added.length);
    focusAt(caret + added.length);
  };

  const onStepNames = people.filter((person) => person.onStep).map((person) => firstName(person.name));
  const told = [...new Set([...onStepNames, ...namedIn(text, people).map((person) => firstName(person.name))])];
  const toldText = told.length ? `Tells ${told.length > 3 ? `${told.length} people` : joinNames(told)}` : 'No worker on this step yet';

  const send = async () => {
    if (sending || !text.trim()) return;
    setSending(true);
    if (await onSend(text.trim())) write('', 0);
    setSending(false);
    box.current?.focus();
  };

  return (
    <S.Write>
      {open && (
        <S.Names id={listId} role="listbox" aria-label="People">
          {found.map((person, index) => (
            <S.Name
              key={person.username}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === at}
              tabIndex={-1}
              // Keeps the keyboard up on a phone
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setPicked(index)}
              onClick={() => pick(person)}
            >
              <WorkerFace id={person.faceId} worker={person.worker} name={person.name} />
              <span>
                <b>{person.name}</b>
                <small>{person.where}</small>
              </span>
            </S.Name>
          ))}
          {!found.length && <p>Nobody with that name.</p>}
        </S.Names>
      )}
      <S.WriteAbout>
        <PickMenu label="About" showLabel value={stepId} options={steps} onPick={onStep} />
        <PickMenu label="Type" value={type} options={WRITABLE_TYPES.map((value) => ({ value, label: TYPE_NAMES[value] }))} onPick={onType} />
        <span className="told">{toldText}</span>
      </S.WriteAbout>
      <S.WriteRow>
        <S.RoundButton aria-label="Add photos or files" onClick={() => fileInput.current?.click()}>
          <AttachFileRoundedIcon />
        </S.RoundButton>
        <S.WriteField>
          <S.WriteBox
            ref={box}
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && found.length ? `${listId}-${at}` : undefined}
            aria-autocomplete="list"
            rows={1}
            value={text}
            readOnly={sending}
            aria-label="Write a message"
            placeholder="Write a message"
            onChange={(e) => write(e.target.value, e.target.selectionStart)}
            onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
            onKeyDown={(e) => {
              if (open && !e.nativeEvent.isComposing) {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  return setDismissed(typing.start);
                }
                if (found.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                  e.preventDefault();
                  return setPicked((at + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length);
                }
                if (found.length && !e.shiftKey && (e.key === 'Enter' || e.key === 'Tab')) {
                  e.preventDefault();
                  return pick(found[at]);
                }
              }
              // A phone's Enter key makes a new line, as in other chat apps
              if (e.key !== 'Enter' || e.shiftKey || phone || e.nativeEvent.isComposing) return;
              e.preventDefault();
              void send();
            }}
          />
          {people.length > 0 && (
            <S.AtButton aria-label="Name a person" onMouseDown={(e) => e.preventDefault()} onClick={startName}>
              <AlternateEmailRoundedIcon />
            </S.AtButton>
          )}
        </S.WriteField>
        <S.RoundButton $main aria-label={sending ? 'Sending' : 'Send'} aria-disabled={sending || !text.trim()} onClick={send}>
          <ArrowUpwardRoundedIcon />
        </S.RoundButton>
      </S.WriteRow>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        aria-label="Photos or files to send"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </S.Write>
  );
};
