import React, { useState } from 'react';
import type { WorkerResponse } from '../../../../services/api';
import { getInitials } from '../../../../utils/getInitials';
import { faceColor } from '../../../../utils/faceColor';
import * as S from './JobOverview.styles';

interface WorkerFaceProps {
  worker?: WorkerResponse;
  id: number;
  /** For someone who isn't a worker, such as an office user */
  name?: string;
  /** Two letters tell Robert from Rosa where names aren't beside the face */
  letters?: 1 | 2;
}

/** A worker's photo, or the first letter of their name. */
export const WorkerFace: React.FC<WorkerFaceProps> = ({ worker, id, name, letters = 1 }) => {
  const [broken, setBroken] = useState(false);
  return (
    <S.Face $bg={faceColor(id)}>
      {worker?.photoUrl && !broken ? (
        <img src={worker.photoUrl} alt="" onError={() => setBroken(true)} />
      ) : (
        getInitials(worker?.name ?? name, '?').slice(0, letters)
      )}
    </S.Face>
  );
};
