import React from 'react';
import { Skeleton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import type { WorkerResponse } from '../../../../services/api';
import { getInitials } from '../../../../utils/getInitials';
import * as S from './Home.styles';

/** A worker's picture, or their initials */
export const WorkerFace: React.FC<{ worker: Pick<WorkerResponse, 'id' | 'name' | 'photoUrl'>; size?: number }> = ({ worker, size = 40 }) => (
  <S.Face $size={size} $n={worker.id ?? 0} title={worker.name}>
    {worker.photoUrl ? <img src={worker.photoUrl} alt="" loading="lazy" /> : getInitials(worker.name, '?')}
  </S.Face>
);

/** The first worker on a job from their name, or an empty place when nobody is going */
export const NameFace: React.FC<{ names?: string[]; size?: number }> = ({ names, size = 38 }) =>
  names?.length ? (
    <WorkerFace size={size} worker={{ id: [...names[0]].reduce((sum, letter) => sum + letter.charCodeAt(0), 0), name: names[0] }} />
  ) : (
    <S.NoFace $size={size} title="Nobody is going yet">
      <AddRoundedIcon />
    </S.NoFace>
  );

export const Loading: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div role="status" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} variant="rounded" height={52} sx={{ mb: 1, borderRadius: 4, bgcolor: 'color-mix(in srgb, currentColor 9%, transparent)' }} />
    ))}
  </div>
);

/** Inside one box of the dashboard, light or dark. A whole page uses the shared LoadFailed. */
export const BoxFailed: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => (
  <S.Empty role="alert">
    This didn’t load. Check your connection.
    {onRetry && (
      <S.Btn type="button" $look="plain" onClick={onRetry} sx={{ mt: 2, mx: 'auto' }}>
        Try again
      </S.Btn>
    )}
  </S.Empty>
);

/** Two bars, one above the other */
export const Compared: React.FC<{ title: string; now: number; before: number; nowText: string; beforeText: string }> = ({ title, now, before, nowText, beforeText }) => {
  const most = Math.max(now, before, 1);
  return (
    <S.Compare>
      <b>{title}</b>
      <span>
        <i style={{ width: `${(now / most) * 52}%`, background: 'var(--now)' }} />
        {nowText}
      </span>
      <span>
        <i style={{ width: `${(before / most) * 52}%`, background: 'var(--then)' }} />
        {beforeText}
      </span>
    </S.Compare>
  );
};
