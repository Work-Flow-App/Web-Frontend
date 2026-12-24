import React, { useState } from 'react';
import type { WorkerResponse } from '../../../../services/api';
import { faceColor } from './people';
import * as S from './JobOverview.styles';

interface WorkerFaceProps {
  worker?: WorkerResponse;
  id: number;
  /** For someone who isn't a worker, such as an office user */
  name?: string;
}

/** A worker's photo, or the first letter of their name. */
export const WorkerFace: React.FC<WorkerFaceProps> = ({ worker, id, name }) => {
  const [broken, setBroken] = useState(false);
  return (
    <S.Face $bg={faceColor(id)}>
      {worker?.photoUrl && !broken ? (
        <img src={worker.photoUrl} alt="" onError={() => setBroken(true)} />
      ) : (
        ((worker?.name ?? name)?.trim()[0] ?? '?').toUpperCase()
      )}
    </S.Face>
  );
};
