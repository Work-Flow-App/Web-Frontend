import React from 'react';
import { useTimeFormatPreference } from '../../../../hooks/useTimeFormatPreference';
import { WatchFace } from './WatchFace';
import * as S from './Home.styles';

/** The watch, the time and the date. Pressing it changes between 12 and 24 hours. */
export const ClockPanel: React.FC<{ now: Date }> = ({ now }) => {
  const [is24Hour, setIs24Hour] = useTimeFormatPreference();
  const [digits, period] = now.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: !is24Hour }).split(/\s/);
  return (
    <S.Clock type="button" onClick={() => setIs24Hour(!is24Hour)} title={is24Hour ? 'Switch to 12-hour time' : 'Switch to 24-hour time'}>
      <WatchFace now={now} />
      <span>
        <b>{digits}{period && <small> {period}</small>}</b>
        <span>{now.toLocaleDateString('en-GB', { weekday: 'long' })}<br />{now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</span>
      </span>
    </S.Clock>
  );
};
