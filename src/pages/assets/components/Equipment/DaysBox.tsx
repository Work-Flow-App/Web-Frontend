import React, { useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { MOST_DAYS, daysFrom } from './holdings';
import * as S from './Equipment.styles';

interface DaysBoxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Any number of days, with the day it comes back. */
export const DaysBox: React.FC<DaysBoxProps> = ({ label, value, onChange }) => {
  const days = daysFrom(value);
  const inputRef = useRef<HTMLInputElement>(null);
  // The list this was chosen from takes the cursor back while it closes, so wait for that
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 260);
    return () => clearTimeout(timer);
  }, []);
  const step = (by: number) => onChange(String(Math.min(MOST_DAYS, Math.max(1, (days ?? 0) + by))));
  const back = days && dayjs().add(days, 'day');
  return (
    <S.Days role="group" aria-label={label}>
      <S.Round aria-label="One day less" disabled={!days || days <= 1} onClick={() => step(-1)}>
        <RemoveRoundedIcon />
      </S.Round>
      <S.TextBox
        inputRef={inputRef}
        value={value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 3))}
        inputProps={{ inputMode: 'numeric', 'aria-label': label }}
      />
      <S.Round aria-label="One day more" disabled={days === MOST_DAYS} onClick={() => step(1)}>
        <AddRoundedIcon />
      </S.Round>
      <p aria-live="polite">
        <b>{days === 1 ? 'day' : 'days'}</b>
        {back ? `Back on ${back.format(back.isSame(dayjs(), 'year') ? 'dddd D MMMM' : 'D MMMM YYYY')}` : 'Type how many days'}
      </p>
    </S.Days>
  );
};
