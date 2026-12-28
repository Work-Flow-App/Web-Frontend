import React, { useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { WorkerResponse } from '../../../../services/api';
import { WorkerFace } from './WorkerFace';
import * as S from './JobOverview.styles';

/** With fewer workers than this, everyone fits on screen and a search box is only in the way */
const SEARCH_FROM = 9;

interface WorkerPickerProps {
  workers: WorkerResponse[];
  chosen: number[];
  saving: boolean;
  onSave: (ids: number[]) => void;
  onCancel: () => void;
}

/** Tap as many workers as the step needs, then save once. */
export const WorkerPicker: React.FC<WorkerPickerProps> = ({ workers, chosen, saving, onSave, onCancel }) => {
  const [ids, setIds] = useState(chosen);
  const [search, setSearch] = useState('');

  // Someone archived but still on the step stays listed, so they can be taken off
  const listed = workers.filter((worker) => worker.id !== undefined && (!worker.archived || chosen.includes(worker.id)));
  const wanted = search.trim().toLowerCase();
  const shown = listed.filter((worker) => !wanted || worker.name?.toLowerCase().includes(wanted));
  const changed = ids.length !== chosen.length || ids.some((id) => !chosen.includes(id));

  if (!listed.length) 
    return (
      <S.Muted>
        You have no workers yet. <S.InText to="/company/workers">Invite your first worker</S.InText>
      </S.Muted>
    );

  return (
    <div>
      {listed.length >= SEARCH_FROM && (
        <S.Field
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search workers"
          aria-label="Search workers"
          style={{ marginBottom: 12 }}
        />
      )}
      <S.WorkerGrid role="group" aria-label="Workers on this step">
        {shown.map((worker) => {
          const id = worker.id!;
          const on = ids.includes(id);
          return (
            <S.WorkerChip key={id} $on={on} aria-pressed={on} onClick={() => setIds(on ? ids.filter((x) => x !== id) : [...ids, id])}>
              <WorkerFace worker={worker} id={id} />
              {worker.name || 'No name'}
              {on && <CheckRoundedIcon />}
            </S.WorkerChip>
          );
        })}
        {!shown.length && <S.Muted>No worker with that name.</S.Muted>}
      </S.WorkerGrid>
      <S.Row sx={{ mt: 1.75 }}>
        <S.MainButton disabled={!changed || saving} onClick={() => onSave(ids)}>
          {saving ? 'Saving' : 'Save workers'}
        </S.MainButton>
        <S.QuietButton onClick={onCancel}>Cancel</S.QuietButton>
      </S.Row>
    </div>
  );
};
