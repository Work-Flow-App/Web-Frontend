import React, { useState } from 'react';
import * as S from './WatchFace.styles';

const TICKS = Array.from({ length: 12 }, (_, hour) => hour);

/** A small analogue watch. Decorative: the time is written out beside it. */
export const WatchFace: React.FC<{ now: Date }> = ({ now }) => {
  // Where the second hand starts; CSS carries it round from there
  const [startSecond] = useState(() => {
    const start = new Date();
    return start.getSeconds() + start.getMilliseconds() / 1000;
  });
  const minutes = now.getMinutes();
  const hours = (now.getHours() % 12) + minutes / 60;

  return (
    <S.Face viewBox="0 0 100 100" aria-hidden="true">
      <S.Bezel cx={50} cy={50} r={47} />
      <S.Shine cx={36} cy={28} rx={30} ry={20} transform="rotate(-32 36 28)" />
      {TICKS.map((hour) => {
        const main = hour % 3 === 0;
        return <S.Tick key={hour} $main={main} x1={50} y1={9} x2={50} y2={main ? 17 : 13} transform={`rotate(${hour * 30} 50 50)`} />;
      })}
      <S.Hand $width={5} x1={50} y1={54} x2={50} y2={29} transform={`rotate(${hours * 30} 50 50)`} />
      <S.Hand $width={3} x1={50} y1={56} x2={50} y2={18} transform={`rotate(${minutes * 6} 50 50)`} />
      <S.SecondHand $offset={startSecond}>
        <line x1={50} y1={61} x2={50} y2={13} />
      </S.SecondHand>
      <S.Pin cx={50} cy={50} r={3.5} />
    </S.Face>
  );
};
