import React, { useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Field } from '../../../../components/UI/PageParts/PageParts.styles';
import { WorkerFace } from '../JobOverview/WorkerFace';
import type { NewJobState } from './useNewJob';
import * as S from './NewJob.styles';

/** With fewer workers than this, everyone fits on screen and a search box is only in the way */
const SEARCH_FROM = 9;

/** Who goes. They get every step of the job; a step can have someone else later. */
export const WorkersLine: React.FC<{ job: NewJobState; onInvite: () => void }> = ({ job, onInvite }) => {
  const { workers, workerIds } = job;
  const [search, setSearch] = useState('');
  const wanted = search.trim().toLowerCase();
  const shown = workers.filter((worker) => !wanted || worker.name?.toLowerCase().includes(wanted));

  return (
    <>
      {workers.length >= SEARCH_FROM && <Field type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workers" aria-label="Search workers" style={{ marginBottom: 8 }} />}
      <S.Options role="group" aria-label="Who goes">
        {shown.map((worker) => {
          const on = workerIds.includes(worker.id!);
          return (
            <S.Option key={worker.id} aria-pressed={on} onClick={() => job.setWorkerIds(on ? workerIds.filter((id) => id !== worker.id) : [...workerIds, worker.id!])}>
              <WorkerFace id={worker.id!} worker={worker} />
              <span className="words">
                <b>{worker.name || 'No name'}</b>
              </span>
              <S.Tick $on={on}>
                <CheckRoundedIcon />
              </S.Tick>
            </S.Option>
          );
        })}
      </S.Options>
      {!shown.length && (
        <S.Quiet>
          {workers.length ? (
            'No worker with that name.'
          ) : (
            <>
              You have no workers yet. <S.InText onClick={onInvite}>Invite your first worker</S.InText>
            </>
          )}
        </S.Quiet>
      )}
      <S.After>
        <S.NextButton onClick={() => job.next('workers')}>{workerIds.length ? 'Next' : 'Choose later'}</S.NextButton>
      </S.After>
    </>
  );
};
