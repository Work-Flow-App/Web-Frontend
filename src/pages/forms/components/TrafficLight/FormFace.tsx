import React, { useState } from 'react';
import { faceColor } from '../../../jobs/components/JobOverview/people';
import type { WorkerResponse } from '../../../../services/api';
import * as S from './TrafficLight.styles';

interface FormFaceProps {
  worker?: WorkerResponse;
  id?: number;
  name?: string;
  size?: number;
}

/** A worker's photo or first letter. A dashed ring when nobody has the form yet. */
export const FormFace: React.FC<FormFaceProps> = ({ worker, id, name, size }) => {
  const [broken, setBroken] = useState(false);
  if (id === undefined) return <S.Face $size={size} aria-hidden="true">?</S.Face>;
  return (
    <S.Face $bg={faceColor(id)} $size={size} aria-hidden="true">
      {worker?.photoUrl && !broken ? <img src={worker.photoUrl} alt="" onError={() => setBroken(true)} /> : ((worker?.name ?? name)?.trim()[0] ?? '?').toUpperCase()}
    </S.Face>
  );
};
