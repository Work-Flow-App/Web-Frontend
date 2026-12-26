import React from 'react';
import { piecesOf, type Step } from '../WorkflowBuilder/steps';
import * as S from './WorkflowLibrary.styles';

interface MiniWheelProps {
  steps: Step[];
  size: number;
  thick: number;
  /** It turns into place when it appears */
  turns?: boolean;
}

/** A workflow's wheel as a picture: the first step in green, steps without a time in grey. */
export const MiniWheel: React.FC<MiniWheelProps> = ({ steps, size, thick, turns = false }) => {
  const middle = size / 2;
  const radius = (size - thick) / 2 - 1;
  const ring = { cx: middle, cy: middle, r: radius, pathLength: 100, strokeWidth: thick };
  const pieces = piecesOf(steps);
  const someTimed = steps.some((step) => step.unit);
  // Round ends stick out. With many steps there's no room for them.
  const roundGap = ((thick + thick / 6) / (2 * Math.PI * radius)) * 100;
  const round = pieces.length > 0 && Math.min(...pieces.map((piece) => piece.size)) > roundGap + 0.5;
  const gap = pieces.length === 1 ? 0 : round ? roundGap : 0.9;
  return (
    <S.Ring width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" $turns={turns}>
      <g fill="none" strokeLinecap={round && pieces.length > 1 ? 'round' : 'butt'} transform={`rotate(-90 ${middle} ${middle})`}>
        {pieces.length === 0 && <circle {...ring} className="none" strokeWidth={Math.max(2, thick / 8)} />}
        {pieces.map((piece, index) => (
          <circle
            key={steps[index].key}
            {...ring}
            className={index === 0 ? 'first' : someTimed && !steps[index].unit ? 'any' : undefined}
            style={{ strokeDasharray: `${Math.max(0.1, piece.size - gap)} 100`, strokeDashoffset: -(piece.start + gap / 2) }}
          />
        ))}
      </g>
    </S.Ring>
  );
};
