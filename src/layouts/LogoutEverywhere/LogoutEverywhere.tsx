import React, { useEffect, useId, useRef, useState } from 'react';
import { Dialog } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Devices } from './Devices';
import * as S from './LogoutEverywhere.styles';

type Step = 'asking' | 'busy' | 'done';

/** Long enough to see the three screens go dark */
const SHOW_DONE_MS = 1100;

const WORDS: Record<Step, [title: string, text: string]> = {
  asking: ['Log out everywhere?', 'This closes WorkFloow on every phone, tablet and computer you used, and on this one. Your jobs and data stay safe.'],
  busy: ['Logging out', 'This takes a moment.'],
  done: ['Done', 'Taking you to the login page.'],
};

/** For a lost phone: one question, then this login is closed on every device, this one too. */
export const LogoutEverywhere: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const id = useId();
  const navigate = useNavigate();
  const { logoutEverywhere } = useAuth();
  const [step, setStep] = useState<Step>('asking');
  const [failed, setFailed] = useState(false);
  // State is a render behind, so a double click would get past it
  const busyRef = useRef(false);
  const stayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (step !== 'done') return;
    const timer = setTimeout(() => navigate('/login', { replace: true }), SHOW_DONE_MS);
    return () => clearTimeout(timer);
  }, [step, navigate]);

  const go = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setFailed(false);
    setStep('busy');
    try {
      await logoutEverywhere();
      setStep('done');
    } catch {
      setFailed(true);
      setStep('asking');
      busyRef.current = false;
    }
  };

  const close = () => {
    if (step !== 'asking') return;
    setFailed(false);
    onClose();
  };

  const [title, text] = WORDS[step];
  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      slotProps={{ paper: { sx: S.paper }, container: { sx: S.container }, backdrop: { sx: S.backdrop }, transition: { onEntered: () => stayRef.current?.focus() } }}
    >
      <Devices off={step === 'done'} />
      <S.Words aria-live="polite">
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-text`}>{text}</p>
        {failed && (
          <p role="alert" className="failed">
            That didn&rsquo;t work, so your devices are still logged in. Check your internet and try again.
          </p>
        )}
      </S.Words>
      <S.Buttons sx={{ visibility: step === 'asking' ? 'visible' : 'hidden' }}>
        <S.Big $main onClick={() => void go()}>
          Log out everywhere
        </S.Big>
        <S.Big ref={stayRef} onClick={close}>
          Stay logged in
        </S.Big>
      </S.Buttons>
    </Dialog>
  );
};
