import React from 'react';
import type { WorkerResponse } from '../../../../services/api';
import { joinNames } from '../JobOverview/jobRules';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { Faces } from './AllJobs.styles';

/** The workers' faces: two of them, and how many more. */
export const Who: React.FC<{ ids: number[]; workers: WorkerResponse[]; most?: number }> = ({ ids, workers, most = 2 }) => {
  const names = ids.flatMap((id) => workers.find((worker) => worker.id === id)?.name ?? []);
  const shown = ids.length > most ? ids.slice(0, most - 1) : ids;
  return (
    <Faces role="img" aria-label={names.length ? joinNames(names) : 'Nobody'} title={joinNames(names) || undefined}>
      {shown.map((id) => (
        <WorkerFace key={id} id={id} worker={workers.find((worker) => worker.id === id)} />
      ))}
      {ids.length > shown.length && <i className="more">+{ids.length - shown.length}</i>}
      {!ids.length && <i className="nobody">–</i>}
    </Faces>
  );
};
