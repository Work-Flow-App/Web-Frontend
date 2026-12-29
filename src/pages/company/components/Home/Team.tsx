import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as S from './Home.styles';
import { DAY_END, DAY_START, jobPath, type TeamRow } from './homeRules';
import { Loading, WorkerFace } from './homeParts';

const FEW = 5;
const at = (hour: number) => `${((hour - DAY_START) / (DAY_END - DAY_START)) * 100}%`;

/** Everyone and their day: what they are on now, what is booked, and who is free. */
export const TeamToday: React.FC<{ team?: TeamRow[]; failed: boolean; now: Date; onGiveJob: () => void }> = ({ team, failed, now, onGiveJob }) => {
  const navigate = useNavigate();
  const [all, setAll] = useState(false);
  const hour = now.getHours() + now.getMinutes() / 60;
  const working = hour > DAY_START && hour < DAY_END;
  const hours = Array.from({ length: (DAY_END - DAY_START) / 2 + 1 }, (_, i) => Math.min(DAY_START + i * 2, DAY_END));

  if (!team) return <><S.Title><h2>Your team today</h2></S.Title>{failed ? <S.Empty role="alert">Your team didn’t load. Refresh the page to try again.</S.Empty> : <Loading />}</>;
  if (!team.length) {
    return (
      <>
        <S.Title><h2>Your team today</h2></S.Title>
        <S.Empty sx={{ '&&': { backgroundColor: 'rgba(255,255,255,.07)', color: '#fff' } }}>
          Nobody is on your team yet.
          <S.Btn type="button" $look="lime" sx={{ mt: 2, mx: 'auto' }} onClick={() => navigate('/company/workers?openAddModal=true')}>Invite a worker</S.Btn>
        </S.Empty>
      </>
    );
  }

  const shown = all ? team : team.slice(0, FEW);
  return (
    <>
      <S.Title><h2>Your team today</h2></S.Title>
      <S.Hours aria-hidden="true">
        {hours.map((one, i) => (Math.abs(one - hour) > 0.9 || !working) && <span key={one} className={i === hours.length - 1 ? 'end' : undefined} style={{ left: at(one) }}>{one}</span>)}
        {working && <b style={{ left: at(Math.min(Math.max(hour, DAY_START + 0.7), DAY_END - 0.7)) }}>Now</b>}
      </S.Hours>
      <S.Rows sx={{ '&& > li + li': { borderTop: '1px solid rgba(255,255,255,.13)' } }}>
        {shown.map((row) => (
          <S.Person key={row.worker.id}>
            <S.PersonTop type="button" onClick={() => navigate(row.jobId ? jobPath(row.jobId) : `/company/workers/${row.worker.id}`)}>
              <WorkerFace worker={row.worker} />
              <span><b>{row.worker.name}</b><small className={row.late ? 'late' : undefined}>{row.says}{row.late && ', late'}</small></span>
            </S.PersonTop>
            {row.free ? (
              <S.GiveJob type="button" onClick={onGiveJob}>Give {row.worker.name?.split(' ')[0]} a job</S.GiveJob>
            ) : row.bars.length > 0 && (
              <S.Track>{row.bars.map((bar, i) => <S.TrackBar key={i} $kind={bar.kind} title={bar.name} style={{ left: at(bar.from), width: `calc(${at(DAY_START + bar.to - bar.from)} - 2px)` }} />)}</S.Track>
            )}
          </S.Person>
        ))}
      </S.Rows>
      {team.length > FEW && <S.Btn type="button" $size={44} onClick={() => setAll(!all)} sx={{ '&&': { backgroundColor: 'rgba(255,255,255,.12)', color: '#fff' }, mt: 1 }}>{all ? 'Show less' : `See all ${team.length}`}</S.Btn>}
      <S.Key><span><S.TrackBar $kind="now" as="i" />Doing now</span><span><S.TrackBar $kind="late" as="i" />Late</span><span><S.TrackBar $kind="booked" as="i" />Booked</span></S.Key>
    </>
  );
};
