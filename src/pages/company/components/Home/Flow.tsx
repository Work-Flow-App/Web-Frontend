import React, { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Popover } from '@mui/material';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import type { WorkflowEventJobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { useDashboardPreferences } from '../../dashboardQueries';
import { howLong, jobPath, nameOfJob, stagesOf, type Stage } from './homeRules';
import { BoxFailed, Loading, NameFace } from './homeParts';
import * as S from './Home.styles';
import { plural } from '../../../../utils/words';

const FEW = 4;
const FEW_IN_COLUMN = 3;

/** One workflow and its jobs: the person's default one, until they look at another. */
function useFlow() {
  const [picked, setPicked] = useState<number>();
  const events = useQuery({ ...queries.workflowEvents(picked), placeholderData: keepPreviousData });
  return { events, stages: stagesOf(events.data), setPicked };
}

const FlowPicker: React.FC<{ id?: number; name?: string; onPick: (id: number) => void }> = ({ id, name, onPick }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const queryClient = useQueryClient();
  const { primaryWorkflowId, update } = useDashboardPreferences();
  // The list is only needed once someone wants to change it
  const list = useQuery({ ...queries.workflows(), enabled: anchor !== null });
  // Until someone chooses one, the server uses the oldest
  const defaultId = primaryWorkflowId ?? (list.data?.length ? Math.min(...list.data.map((one) => one.id ?? Infinity)) : undefined);

  const makeDefault = (next: number) => {
    onPick(next);
    update({ primaryWorkflowId: next }, () => void queryClient.invalidateQueries({ queryKey: queries.workflowEvents().queryKey }));
  };

  return (
    <>
      <S.Picker type="button" aria-haspopup="true" aria-expanded={anchor !== null} onClick={(event) => setAnchor(event.currentTarget)}>
        <i><AccountTreeRoundedIcon /></i>
        <span>
          <b>{name || 'Your workflow'}</b>
          <small>{id !== undefined && id === primaryWorkflowId ? 'Your default' : 'Change workflow'}</small>
        </span>
        <ExpandMoreRoundedIcon />
      </S.Picker>
      <Popover open={anchor !== null} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} slotProps={{ paper: { sx: { mt: 1, borderRadius: '20px', backgroundImage: 'none' } } }}>
        <S.Menu>
          {list.isLoading && <Loading rows={3} />}
          {list.isError && <BoxFailed onRetry={() => void list.refetch()} />}
          {list.data?.map((one) => (
            <S.MenuRow key={one.id} $on={one.id === id}>
              <S.Btn as="button" type="button" $look="soft" sx={{ '&&': { backgroundColor: 'transparent' } }} onClick={() => { onPick(one.id!); setAnchor(null); }}>
                {one.name ?? `Workflow ${one.id}`}
              </S.Btn>
              <S.Btn type="button" $look={one.id === defaultId ? 'lime' : 'soft'} $size={40} aria-pressed={one.id === defaultId} onClick={() => makeDefault(one.id!)} sx={{ flex: 'none', px: 1.5, fontSize: '0.9375rem' }}>
                {one.id === defaultId ? 'Default' : 'Make default'}
              </S.Btn>
            </S.MenuRow>
          ))}
          {list.data?.length === 0 && <S.Empty>You have no workflows yet.</S.Empty>}
        </S.Menu>
      </Popover>
    </>
  );
};

/** Where a job is and who is on it, shown under its name */
const JobFold: React.FC<{ job: WorkflowEventJobResponse; open: boolean }> = ({ job, open }) => {
  const navigate = useNavigate();
  const names = job.assignedWorkerNames ?? [];
  const address = job.address ? formatAddress(job.address) : '';
  return (
    <S.Fold $open={open}>
      <div>
        <S.FoldIn>
          <p>{address || 'No address yet'}. {names.length ? `${names.join(', ')} ${names.length === 1 ? 'is' : 'are'} on it.` : 'Nobody is going yet.'}</p>
          <div>
            <S.Btn type="button" onClick={() => navigate(jobPath(job.jobId))}>Open job</S.Btn>
            {names.length ? (
              <S.Btn type="button" $look="plain" onClick={() => navigate(jobPath(job.jobId, 'step-activity'))}>Message</S.Btn>
            ) : (
              <S.Btn type="button" $look="lime" onClick={() => navigate(jobPath(job.jobId))}>Choose worker</S.Btn>
            )}
          </div>
        </S.FoldIn>
      </div>
    </S.Fold>
  );
};
const HowLong: React.FC<{ job: WorkflowEventJobResponse }> = ({ job }) =>
  job.currentStepSlaBreached ? <small className="bad">Past its time limit</small> : <small>{job.currentStepStartedAt ? `Here ${howLong(job.currentStepStartedAt)}` : 'Not started'}</small>;

const Total: React.FC<{ stages: Stage[] }> = ({ stages }) => {
  const late = stages.reduce((sum, stage) => sum + stage.late, 0);
  const all = stages.reduce((sum, stage) => sum + stage.count, 0);
  return <p><b>{all}</b> {all === 1 ? 'job' : 'jobs'}{late > 0 && <>, <strong>{late} late</strong></>}</p>;
};

/** Keeps the highlight behind the chosen stage, wherever the row of stages wraps */
function useGlide(at: number, stages: Stage[]) {
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<React.CSSProperties>({ opacity: 0 });
  useLayoutEffect(() => {
    const row = box.current;
    if (!row) return;
    const measure = () => {
      const button = row.querySelectorAll<HTMLElement>('button')[at];
      if (button) setPlace({ width: button.offsetWidth, height: button.offsetHeight, transform: `translate(${button.offsetLeft}px, ${button.offsetTop}px)` });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(row);
    return () => watch.disconnect();
  }, [at, stages.length]);
  return { box, place };
}

const Stages: React.FC<{ stages: Stage[] }> = ({ stages }) => {
  const navigate = useNavigate();
  // Opens on the stage that needs someone, or the first one with a job
  const lateAt = stages.findIndex((stage) => stage.late > 0);
  const firstBusy = lateAt >= 0 ? lateAt : Math.max(0, stages.findIndex((stage) => stage.count > 0));
  const [picked, setPicked] = useState<{ at: number; back: boolean }>();
  const [open, setOpen] = useState<number>();
  const [all, setAll] = useState(false);
  const at = Math.min(picked?.at ?? firstBusy, stages.length - 1);
  const { box, place } = useGlide(at, stages);
  const stage = stages[at];
  const shown = all ? stage.jobs : stage.jobs.slice(0, FEW);

  const pick = (next: number) => {
    if (next === at) return;
    setPicked({ at: next, back: next < at });
    setOpen(undefined);
    setAll(false);
  };

  return (
    <>
      <S.Stages ref={box} $n={stages.length} role="group" aria-label="Stages">
        <S.Glide style={place} />
        {stages.map((one, i) => (
          <S.StageButton key={`${one.name}-${i}`} type="button" aria-pressed={i === at} $on={i === at} $some={one.count > 0} $edge={stages.length === 1 ? 'only' : i === 0 ? 'first' : i === stages.length - 1 ? 'last' : ''} onClick={() => pick(i)}>
            <b>{one.count}{one.late > 0 && <i title={`${one.late} late`} />}</b>
            {one.name}
          </S.StageButton>
        ))}
      </S.Stages>
      <S.Title sx={{ mb: 1, px: 0.5 }}><h2>{stage.name}</h2><span>{plural(stage.count, 'job')}</span></S.Title>
      <S.FlowJobs key={at}>
        {shown.map((job, i) => (
          <S.FlowJob key={job.jobId} $n={Math.min(i, 8)} $back={picked?.back ?? false} $open={open === job.jobId}>
            <S.FlowJobTop type="button" aria-expanded={open === job.jobId} onClick={() => setOpen(open === job.jobId ? undefined : job.jobId)}>
              <NameFace names={job.assignedWorkerNames} />
              <S.RowText><b>{nameOfJob(job)}</b><HowLong job={job} /></S.RowText>
              <ExpandMoreRoundedIcon />
            </S.FlowJobTop>
            <JobFold job={job} open={open === job.jobId} />
          </S.FlowJob>
        ))}
        {!stage.count && <li><S.Empty>No jobs in {stage.name} right now</S.Empty></li>}
      </S.FlowJobs>
      {stage.jobs.length > FEW && <S.Btn type="button" $look="soft" onClick={() => setAll(!all)} sx={{ mt: 1, width: '100%' }}>{all ? 'Show less' : `See all ${stage.jobs.length}`}</S.Btn>}
      {stage.count > stage.jobs.length && <S.Btn type="button" $look="soft" onClick={() => navigate('/company/jobs')} sx={{ mt: 1, width: '100%' }}>See all jobs</S.Btn>}
    </>
  );
};

/** The Workflow box: one stage at a time */
export const FlowStage: React.FC = () => {
  const { events, stages, setPicked } = useFlow();
  return (
    <>
      <S.FlowTop>
        <FlowPicker id={events.data?.workflowId} name={events.data?.workflowName} onPick={setPicked} />
        {stages.length > 0 && <Total stages={stages} />}
      </S.FlowTop>
      {events.isLoading ? <Loading /> : events.isError && !events.data ? <BoxFailed onRetry={() => void events.refetch()} /> : stages.length ? <Stages key={events.data?.workflowId} stages={stages} /> : <S.Empty sx={{ mt: 2 }}>This workflow has no stages yet. Add them on the Workflows page.</S.Empty>}
    </>
  );
};

/** The wide card: every stage side by side */
export const FlowBoard: React.FC = () => {
  const { events, stages, setPicked } = useFlow();
  const [open, setOpen] = useState<number>();
  const [all, setAll] = useState<number>();
  const most = Math.max(...stages.map((stage) => stage.count), 1);
  return (
    <>
      <S.FlowTop>
        <FlowPicker id={events.data?.workflowId} name={events.data?.workflowName} onPick={setPicked} />
        {stages.length > 0 && <Total stages={stages} />}
      </S.FlowTop>
      {events.isLoading ? <Loading /> : events.isError && !events.data ? <BoxFailed onRetry={() => void events.refetch()} /> : (
        <S.Columns key={events.data?.workflowId}>
          {stages.map((stage, i) => (
            <S.Column key={`${stage.name}-${i}`} $n={i}>
              <h3><span>{stage.name}</span><b>{stage.count}</b></h3>
              <S.ColumnBar><i style={{ width: `${(stage.count / most) * 100}%` }} /></S.ColumnBar>
              <S.FlowJobs as="div">
                {(all === i ? stage.jobs : stage.jobs.slice(0, FEW_IN_COLUMN)).map((job) => (
                  <S.Card key={job.jobId} $open={open === job.jobId} $late={Boolean(job.currentStepSlaBreached)}>
                    <S.FlowJobTop type="button" aria-expanded={open === job.jobId} onClick={() => setOpen(open === job.jobId ? undefined : job.jobId)} sx={{ gap: 1 }}>
                      <S.RowText><b>{nameOfJob(job)}</b><HowLong job={job} /></S.RowText>
                      <NameFace size={30} names={job.assignedWorkerNames} />
                    </S.FlowJobTop>
                    <JobFold job={job} open={open === job.jobId} />
                  </S.Card>
                ))}
                {!stage.count && <S.Empty sx={{ py: 2 }}>No jobs</S.Empty>}
                {stage.jobs.length > FEW_IN_COLUMN && <S.Btn type="button" $look="soft" $size={44} sx={{ '&&': { backgroundColor: 'transparent' } }} onClick={() => setAll(all === i ? undefined : i)}>{all === i ? 'Show less' : `${stage.jobs.length - FEW_IN_COLUMN} more`}</S.Btn>}
              </S.FlowJobs>
            </S.Column>
          ))}
        </S.Columns>
      )}
    </>
  );
};
