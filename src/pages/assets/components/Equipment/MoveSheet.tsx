import React, { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import AddLocationAltOutlinedIcon from '@mui/icons-material/AddLocationAltOutlined';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import type { JobResponse, WorkerResponse } from '../../../../services/api';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { PickList } from '../../../../components/UI/PickList/PickList';
import { DaysBox } from './DaysBox';
import { ElsewhereSheet } from './ElsewhereSheet';
import { aboutJob, currentJobOf, daysFrom, daysLate, dueText, jobName, type Tool } from './holdings';
import { isOpenJob } from '../../../../utils/openJobs';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import { ToolPicture } from './ToolPicture';
import type { useMoveTool } from './useMoveTool';
import * as S from './Equipment.styles';

const OWN_JOB = -1;
const NO_JOB = 0;
const NO_DATE = 0;
const OWN_DAYS = -1;
const LENGTHS = [
  { value: 1, label: '1 day' },
  { value: 3, label: '3 days' },
  { value: 7, label: '1 week' },
  { value: 14, label: '2 weeks' },
  { value: 30, label: '1 month' },
];
const SEARCH_FROM = 9;

const lowerFirst = (name: string) => (/^[A-Z][a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name);

interface MoveSheetProps {
  tool: Tool;
  jobs: JobResponse[];
  workers: WorkerResponse[];
  move: ReturnType<typeof useMoveTool>;
  /** The job someone is looking at, so tools go there unless they choose otherwise */
  forJob?: JobResponse;
  onEdit: () => void;
  onSeeAll?: () => void;
  onClose: () => void;
}

/** Hand a tool out, or say it's back. */
export const MoveSheet: React.FC<MoveSheetProps> = ({ tool, jobs, workers, move, forJob, onEdit, onSeeAll, onClose }) => {
  const [jobChoice, setJobChoice] = useState(forJob && isOpenJob(forJob) ? forJob.id! : OWN_JOB);
  const [days, setDays] = useState(3);
  const [ownDays, setOwnDays] = useState('5');
  /** How much more time, while it's being typed */
  const [extraDays, setExtraDays] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [menu, setMenu] = useState<{ name: 'job' | 'days' | 'more'; anchor: HTMLElement } | null>(null);
  const [elsewhere, setElsewhere] = useState(false);
  const { asset, assignment } = tool;
  const { busy } = move;

  const openJobs = useMemo(() => jobs.filter(isOpenJob), [jobs]);
  const holder = workers.find((worker) => worker.id === assignment?.assignedWorkerId);
  const team = useMemo(() => {
    const onJob = new Set(forJob?.assignedWorkerIds);
    return workers
      .filter((worker) => !worker.archived && worker.id !== assignment?.assignedWorkerId)
      .sort((a, b) => Number(onJob.has(b.id!)) - Number(onJob.has(a.id!)));
  }, [workers, assignment, forJob]);
  const shown = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return team.filter((worker) => words.every((word) => (worker.name ?? '').toLowerCase().includes(word)));
  }, [team, text]);

  const jobFor = (worker?: WorkerResponse) => (jobChoice === OWN_JOB ? worker && currentJobOf(worker.id, openJobs) : openJobs.find((job) => job.id === jobChoice));
  const chosenJob = openJobs.find((job) => job.id === jobChoice);
  const kept = days === NO_DATE ? undefined : days === OWN_DAYS ? daysFrom(ownDays) : days;
  const unfinished = days === OWN_DAYS && !kept;
  const out = !asset.available;
  const phone = holder?.mobile || holder?.telephone;
  const late = daysLate(assignment) > 0;

  // With one job chosen for everyone, what differs is who works on it
  const aboutPerson = (worker: WorkerResponse, job?: JobResponse) => {
    if (chosenJob) return chosenJob.assignedWorkerIds?.includes(worker.id!) ? 'Works on this job' : 'Not on this job';
    return job ? [jobName(job), aboutJob(job)].filter(Boolean).join(', ') : 'Not for a job';
  };

  const done = (saved: boolean) => saved && onClose();
  const close = () => !busy && onClose();
  const name = lowerFirst(asset.name ?? '');

  if (elsewhere) {
    return (
      <ElsewhereSheet
        toolName={name}
        busy={busy}
        onClose={() => setElsewhere(false)}
        onUse={(address) => void move.handOut(tool, { job: chosenJob, address, days: kept }).then(done)}
      />
    );
  }

  return (
    <Sheet open labelledBy="move-title" onClose={close}>
      <S.Inside>
        <S.SheetHead>
          <S.PictureButton onClick={onEdit} aria-label={`Change ${asset.name}`}>
            <ToolPicture name={asset.name} attachments={asset.attachments} tone="dark" size={78} />
            <span className="pen">
              <EditOutlinedIcon />
            </span>
          </S.PictureButton>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id="move-title">{out ? `${holder?.name ?? (assignment?.jobId ? jobName({ jobRef: assignment.jobRef, id: assignment.jobId }) : 'Someone')} has the ${name}` : `Who takes the ${name}?`}</h2>
            {assignment && <p className={late ? 'late' : undefined}>{[assignment.jobRef && holder && `Job ${assignment.jobRef}`, dueText(assignment)].filter(Boolean).join('. ')}</p>}
          </div>
        </S.SheetHead>

        {out && (
          <>
            <S.Big disabled={busy || !assignment} onClick={() => void move.bringBack([tool]).then(done)}>
              <CheckRoundedIcon />
              It is back
            </S.Big>
            <S.Pair>
              {phone && (
                <S.CallLink href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
                  <PhoneOutlinedIcon fontSize="small" />
                  Call {holder!.name?.split(' ')[0]}
                </S.CallLink>
              )}
              <S.Action disabled={busy || !assignment} aria-haspopup="menu" onClick={(e) => setMenu({ name: 'more', anchor: e.currentTarget })}>
                More time
              </S.Action>
            </S.Pair>
            {extraDays !== null && (
              <Box sx={{ mt: 1.5 }}>
                <DaysBox label="How many more days" value={extraDays} onChange={setExtraDays} />
                <S.Action $look="ink" disabled={busy || !daysFrom(extraDays)} onClick={() => void move.giveMoreTime(tool, daysFrom(extraDays)!).then(done)} sx={{ width: '100%' }}>
                  Give more time
                </S.Action>
              </Box>
            )}
            <S.Label>Or give it to</S.Label>
          </>
        )}

        <S.Settings>
          <S.TextPick aria-haspopup="menu" onClick={(e) => setMenu({ name: 'job', anchor: e.currentTarget })}>
            {jobChoice === OWN_JOB ? 'For their own job' : chosenJob ? `For ${jobName(chosenJob)}` : 'Not for a job'}
            <ExpandMoreRoundedIcon />
          </S.TextPick>
          <S.TextPick aria-haspopup="menu" onClick={(e) => setMenu({ name: 'days', anchor: e.currentTarget })}>
            {days === NO_DATE ? 'No return date' : days === OWN_DAYS ? 'My own days' : `Back in ${LENGTHS.find((length) => length.value === days)?.label}`}
            <ExpandMoreRoundedIcon />
          </S.TextPick>
        </S.Settings>
        {days === OWN_DAYS && <DaysBox label="How many days" value={ownDays} onChange={setOwnDays} />}

        {team.length >= SEARCH_FROM && (
          <S.TextBox sx={{ mb: 1.25 }} placeholder="Find a person" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ 'aria-label': 'Find a person' }} />
        )}
        <S.People>
          {shown.map((worker) => {
            const job = jobFor(worker);
            return (
              <S.Person key={worker.id} disabled={busy || unfinished || (out && !assignment)} onClick={() => void move.handOut(tool, { worker, job, days: kept }).then(done)}>
                <FormFace worker={worker} id={worker.id} size={48} />
                <span>
                  <b>{worker.name}</b>
                  <small>{aboutPerson(worker, job)}</small>
                </span>
              </S.Person>
            );
          })}
          {!text && forJob && chosenJob && (!out || assignment?.assignedWorkerId) && (
            <S.Person disabled={busy || unfinished || (out && !assignment)} onClick={() => void move.handOut(tool, { job: chosenJob, days: kept }).then(done)}>
              <S.Pin $size={48}>
                <WorkOutlineRoundedIcon />
              </S.Pin>
              <span>
                <b>Nobody named</b>
                <small>Just leave it at {jobName(chosenJob)}</small>
              </span>
            </S.Person>
          )}
          {!text && (
            <S.Person disabled={busy || unfinished || (out && !assignment)} onClick={() => setElsewhere(true)}>
              <S.Pin $size={48}>
                <AddLocationAltOutlinedIcon />
              </S.Pin>
              <span>
                <b>Somewhere else</b>
                <small>Pick a place on the map</small>
              </span>
            </S.Person>
          )}
        </S.People>
        {text && shown.length === 0 && <S.Label>Nobody found</S.Label>}

        {onSeeAll && (
          <S.Foot sx={{ mt: 2 }}>
            <S.TextButton onClick={onSeeAll}>Everything about this tool</S.TextButton>
          </S.Foot>
        )}
      </S.Inside>

      <PickList
        anchor={menu?.name === 'job' ? menu.anchor : null}
        value={jobChoice}
        searchLabel="Search jobs"
        options={[
          { value: OWN_JOB, label: 'Their own job' },
          { value: NO_JOB, label: 'Not for a job' },
          ...openJobs.map((job) => ({ value: job.id!, label: [jobName(job), aboutJob(job)].filter(Boolean).join(', ') })),
        ]}
        onClose={() => setMenu(null)}
        onPick={(value) => {
          setJobChoice(value);
          setMenu(null);
        }}
      />
      <PickList
        anchor={menu?.name === 'days' ? menu.anchor : null}
        value={days}
        searchLabel="Search"
        options={[...LENGTHS, { value: OWN_DAYS, label: 'Choose my own' }, { value: NO_DATE, label: 'No return date' }]}
        onClose={() => setMenu(null)}
        onPick={(value) => {
          setDays(value);
          setMenu(null);
        }}
      />
      <PickList
        anchor={menu?.name === 'more' ? menu.anchor : null}
        searchLabel="Search"
        options={[...LENGTHS.map(({ value, label }) => ({ value, label: `${label} from today` })), { value: OWN_DAYS, label: 'Choose my own' }]}
        onClose={() => setMenu(null)}
        onPick={(value) => {
          setMenu(null);
          if (value === OWN_DAYS) setExtraDays('5');
          else void move.giveMoreTime(tool, value).then(done);
        }}
      />
    </Sheet>
  );
};
