import React from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { Row } from './jobRows';
import { RingBox } from './AllJobs.styles';

/** How far a job is: finished steps, the one it's on, and what's left. */
export const Ring: React.FC<{ step: Row['step']; size?: number }> = ({ step: { total, done }, size = 40 }) => {
  const radius = size / 2 - 2.5;
  const round = 2 * Math.PI * radius;
  const parts = Math.max(total, 1);
  const part = round / parts;
  const gap = parts > 1 ? Math.min(3, part * 0.3) : 0;
  return (
    <RingBox style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {Array.from({ length: parts }, (_, i) => (
          <circle
            key={i}
            className={!total ? 'left' : i < done ? 'done' : i === done ? 'now' : 'left'}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth="4"
            strokeDasharray={`${part - gap} ${round - part + gap}`}
            strokeDashoffset={-(i * part + gap / 2)}
          />
        ))}
      </svg>
      {total > 0 && (done < total ? done + 1 : <CheckRoundedIcon style={{ fontSize: size * 0.5 }} />)}
    </RingBox>
  );
};
