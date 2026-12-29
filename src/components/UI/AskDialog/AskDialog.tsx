import React, { useId, useRef, useState } from 'react';
import { Dialog } from '@mui/material';
import * as S from './AskDialog.styles';

export interface AskChoice {
  label: string;
  /** main: the safe thing to do. danger: something is lost. plain: go back */
  look: 'main' | 'danger' | 'plain';
  onPick: () => void | Promise<unknown>;
}

interface AskDialogProps {
  open: boolean;
  title: string;
  text?: string;
  /** The first one that isn't "danger" gets the focus, so Enter never loses anything */
  choices: AskChoice[];
  onClose: () => void;
}

/** A short question in the middle of the screen, or at the bottom on a phone, with big clear buttons. */
export const AskDialog: React.FC<AskDialogProps> = ({ open, title, text, choices, onClose }) => {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const safeRef = useRef<HTMLButtonElement>(null);
  const safe = choices.findIndex((choice) => choice.look !== 'danger');

  const pick = async (choice: AskChoice) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await choice.onPick();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} aria-labelledby={`${id}-title`} aria-describedby={text ? `${id}-text` : undefined} slotProps={{ paper: { sx: S.paper }, container: { sx: S.container }, transition: { onEntered: () => safeRef.current?.focus() } }}>
      <S.Title id={`${id}-title`}>{title}</S.Title>
      {text && <S.Text id={`${id}-text`}>{text}</S.Text>}
      <S.Choices>
        {choices.map((choice, index) => (
          <S.Choice key={choice.label} $look={choice.look} ref={index === safe ? safeRef : undefined} disabled={busy} onClick={() => void pick(choice)}>
            {choice.label}
          </S.Choice>
        ))}
      </S.Choices>
    </Dialog>
  );
};
