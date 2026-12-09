import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { getErrorStatus } from '../../../utils/authFlow';
import { useResendVerification } from '../authQueries';
import * as styles from '../Login/styles';

const COOLDOWN_SECONDS = 60;

interface ResendConfirmationButtonProps {
  email: string;
  label?: string;
  /** 'link' fits inside a notice; 'button' stands on its own */
  appearance?: 'button' | 'link';
}

export const ResendConfirmationButton: React.FC<ResendConfirmationButtonProps> = ({
  email,
  label = 'Send the confirmation email again',
  appearance = 'button',
}) => {
  const resend = useResendVerification();
  const sending = resend.isPending;
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [status, setStatus] = useState<'idle' | 'sent' | 'rate-limited'>('idle');

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleClick = () => {
    resend.mutate(email, {
      onSuccess: () => setStatus('sent'),
      // The backend answers 200 whether or not the address exists; only rate limiting surfaces
      onError: (error) => setStatus(getErrorStatus(error) === 429 ? 'rate-limited' : 'sent'),
      onSettled: () => setSecondsLeft(COOLDOWN_SECONDS),
    });
  };

  const buttonText = sending
    ? 'Sending...'
    : secondsLeft > 0
      ? `Send again in ${secondsLeft}s`
      : label;

  return (
    <>
      <Box
        component="button"
        type="button"
        disabled={sending || secondsLeft > 0 || !email}
        onClick={handleClick}
        sx={appearance === 'button' ? styles.secondaryBtn : undefined}
      >
        {buttonText}
      </Box>
      {status === 'sent' && (
        <Box component="p" role="status" sx={styles.statusText}>
          Sent. Check your inbox and spam folder for an email from Workfloow.
        </Box>
      )}
      {status === 'rate-limited' && (
        <Box component="p" role="status" sx={styles.statusTextWarning}>
          Too many attempts. Please wait a minute and try again.
        </Box>
      )}
    </>
  );
};
