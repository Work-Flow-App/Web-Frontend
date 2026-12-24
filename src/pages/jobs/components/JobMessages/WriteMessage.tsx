import React, { useRef, useState } from 'react';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import type { StepCommentCreateRequestTypeEnum } from '../../../../../workflow-api';
import { PickMenu } from '../JobOverview/PickMenu';
import { TYPE_NAMES, WRITABLE_TYPES } from './messages';
import * as S from './JobMessages.styles';

interface WriteMessageProps {
  steps: { value: number; label: string }[];
  stepId: number;
  onStep: (stepId: number) => void;
  /** Who gets told about it, e.g. "Tells Andrew and Robert" */
  told: string;
  type: StepCommentCreateRequestTypeEnum;
  onType: (type: StepCommentCreateRequestTypeEnum) => void;
  phone: boolean;
  /** Resolves false when it failed, so what was typed stays */
  onSend: (text: string) => Promise<boolean>;
  onFiles: (files: File[]) => void;
}

export const WriteMessage: React.FC<WriteMessageProps> = ({ steps, stepId, onStep, told, type, onType, phone, onSend, onFiles }) => {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const send = async () => {
    if (sending || !text.trim()) return;
    setSending(true);
    if (await onSend(text.trim())) setText('');
    setSending(false);
    box.current?.focus();
  };

  return (
    <S.Write>
      <S.WriteAbout>
        <PickMenu label="About" showLabel value={stepId} options={steps} onPick={onStep} />
        <PickMenu label="Type" value={type} options={WRITABLE_TYPES.map((value) => ({ value, label: TYPE_NAMES[value] }))} onPick={onType} />
        <span className="told">{told}</span>
      </S.WriteAbout>
      <S.WriteRow>
        <S.RoundButton aria-label="Add photos or files" onClick={() => fileInput.current?.click()}>
          <AttachFileRoundedIcon />
        </S.RoundButton>
        <S.WriteBox
          ref={box}
          rows={1}
          value={text}
          readOnly={sending}
          aria-label="Write a message"
          placeholder="Write a message"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // A phone's Enter key makes a new line, as in other chat apps
            if (e.key !== 'Enter' || e.shiftKey || phone || e.nativeEvent.isComposing) return;
            e.preventDefault();
            void send();
          }}
        />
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
