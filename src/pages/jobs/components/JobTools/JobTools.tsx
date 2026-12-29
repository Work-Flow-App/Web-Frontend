import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import type { AssetResponse, JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { EquipmentForm } from '../../../assets/components/Equipment/EquipmentForm';
import { daysLate, dueText, lengthOf, searchTools, span, type Tool } from '../../../assets/components/Equipment/holdings';
import { isOpenJob } from '../../../../utils/openJobs';
import { MoveSheet } from '../../../assets/components/Equipment/MoveSheet';
import { ToolPicture } from '../../../assets/components/Equipment/ToolPicture';
import { useMoveTool } from '../../../assets/components/Equipment/useMoveTool';
import { Tool as ToolButton, Tools } from '../../../assets/components/Equipment/Equipment.styles';
import { Action, Card, Foot, Quiet, TextButton } from '../../../../components/UI/Sheet/Sheet.styles';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import * as S from './JobTools.styles';

const JOBS_OFFERED = 100;
const READY_SHOWN = { phone: 9, computer: 14 };
const PAST_SHOWN = 5;

const byName = (a: Tool, b: Tool) => (a.asset.name ?? '').localeCompare(b.asset.name ?? '', undefined, { numeric: true });

/** The tools on a job, the ones that can go there, and the ones that came back. */
export const JobTools: React.FC<{ job: JobResponse }> = ({ job }) => {
  const navigate = useNavigate();
  const { breakpoints } = useTheme();
  const phone = useMediaQuery(breakpoints.down('sm'));
  const jobId = job.id ?? 0;
  const onThisJob = useQuery({ ...queries.jobTools(jobId), enabled: jobId > 0 });
  const assets = useQuery(queries.activeAssets());
  const { data: workers = [] } = useQuery(queries.workers());
  const { data: newest = [] } = useQuery(queries.newestJobs(JOBS_OFFERED));
  const move = useMoveTool();

  const [text, setText] = useState('');
  const [allReady, setAllReady] = useState(false);
  const [allPast, setAllPast] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [editing, setEditing] = useState<AssetResponse | null>(null);

  const jobs = useMemo(() => [job, ...newest.filter((other) => other.id !== job.id)], [job, newest]);
  const { here, past } = useMemo(() => {
    const byId = new Map((assets.data ?? []).map((asset) => [asset.id, asset]));
    // An old tool isn't in the list any more, but its name is kept with who had it
    const tools = (onThisJob.data ?? []).map((assignment): Tool => ({
      asset: byId.get(assignment.assetId) ?? { id: assignment.assetId, name: assignment.assetName, available: false },
      assignment,
    }));
    return {
      here: tools.filter((tool) => !tool.assignment!.returnedAt).sort((a, b) => daysLate(b.assignment) - daysLate(a.assignment) || byName(a, b)),
      past: tools.filter((tool) => tool.assignment!.returnedAt).sort((a, b) => b.assignment!.returnedAt!.localeCompare(a.assignment!.returnedAt!)),
    };
  }, [assets.data, onThisJob.data]);
  const ready = useMemo(() => (assets.data ?? []).filter((asset) => asset.available).map((asset): Tool => ({ asset })).sort(byName), [assets.data]);

  if (onThisJob.isPending || assets.isPending) return <Quiet className="busy" aria-busy="true" aria-label="Loading the equipment" />;
  if (!onThisJob.data || !assets.data) {
    return (
      <Quiet>
        <b>Couldn’t load the equipment.</b>
        <Action
          onClick={() => {
            void onThisJob.refetch();
            void assets.refetch();
          }}
        >
          Try again
        </Action>
      </Quiet>
    );
  }

  const open = isOpenJob(job);
  const found = searchTools(ready, text, workers);
  const limit = allReady ? Infinity : READY_SHOWN[phone ? 'phone' : 'computer'];
  const opened = openId === null ? undefined : [...here, ...ready].find((tool) => tool.asset.id === openId);
  const late = here.filter((tool) => daysLate(tool.assignment) > 0).length;
  const workerOf = (id?: number | null) => workers.find((worker) => worker.id === id);
  const headline = here.length === 0 ? (open ? 'Tap a tool below to send it here' : 'Everything is back') : late === 0 ? 'Tap a tool to bring it back' : late === 1 ? '1 should be back by now' : `${late} should be back by now`;

  return (
    <>
      <S.OnJob aria-label="On this job">
        <header>
          <div>
            <h2>{here.length === 0 ? 'No equipment here' : 'On this job'}</h2>
            <p>{headline}</p>
          </div>
          {here.length > 0 && <b>{here.length}</b>}
        </header>
        {here.length > 0 && (
          <Tools>
            {here.map(({ asset, assignment }) => {
              const worker = workerOf(assignment!.assignedWorkerId);
              const isLate = daysLate(assignment) > 0;
              return (
                <li key={assignment!.assignmentId}>
                  <ToolButton $onDark onClick={() => setOpenId(asset.id!)}>
                    <S.Held>
                      <ToolPicture name={asset.name} attachments={asset.attachments} tone={isLate ? 'late' : 'dark'} size={phone ? 82 : 104} />
                      {assignment!.assignedWorkerId && <FormFace worker={worker} id={assignment!.assignedWorkerId} size={phone ? 32 : 38} />}
                    </S.Held>
                    <b>{asset.name}</b>
                    {worker && <S.Who $late={false}>{worker.name?.split(' ')[0]}</S.Who>}
                    <S.Who $late={isLate}>{dueText(assignment!)}</S.Who>
                  </ToolButton>
                </li>
              );
            })}
          </Tools>
        )}
        {!open && here.length > 0 && (
          <S.Over>
            <span>This job is over, but {here.length === 1 ? 'this is' : 'these are'} still out.</span>
            <Action $look="lime" disabled={move.busy} onClick={() => void move.bringBack(here)}>
              {here.length === 1 ? 'Bring it back' : `Bring all ${here.length} back`}
            </Action>
          </S.Over>
        )}
      </S.OnJob>

      <S.Below>
        {open && (
          <S.Workshop aria-label="Ready in the workshop">
            <header>
              <div>
                <h2>Ready in the workshop</h2>
                <p>{ready.length === 0 && assets.data.length > 0 ? 'Everything is out right now.' : 'Tap a tool to send it to this job.'}</p>
              </div>
              {ready.length > READY_SHOWN.phone && (
                <S.Find
                  placeholder="Find a tool"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  startAdornment={<SearchRoundedIcon fontSize="small" />}
                  inputProps={{ 'aria-label': 'Find a tool', type: 'search' }}
                />
              )}
            </header>
            {assets.data.length === 0 ? (
              <Action $look="ink" onClick={() => navigate('/company/assets?openAddModal=true')}>
                <AddRoundedIcon />
                Add your first tool
              </Action>
            ) : ready.length > 0 && found.length === 0 ? (
              <p>Nothing in the workshop matches. It may be out already.</p>
            ) : (
              <Tools>
                {found.slice(0, limit).map(({ asset }) => (
                  <li key={asset.id}>
                    <ToolButton $onDark onClick={() => setOpenId(asset.id!)}>
                      <ToolPicture name={asset.name} attachments={asset.attachments} tone="light" size={phone ? 74 : 88} />
                      <b>{asset.name}</b>
                    </ToolButton>
                  </li>
                ))}
              </Tools>
            )}
            {found.length > limit && <Action onClick={() => setAllReady(true)}>Show all {found.length}</Action>}
          </S.Workshop>
        )}

        {past.length > 0 && (
          <Card aria-label="Was here before">
            <h2>Was here before</h2>
            <ol>
              {past.slice(0, allPast ? undefined : PAST_SHOWN).map(({ asset, assignment }) => (
                <li key={assignment!.assignmentId}>
                  <ToolPicture name={asset.name} attachments={asset.attachments} tone="light" size={48} />
                  <span>
                    <b>{asset.name}</b>
                    <small>{[workerOf(assignment!.assignedWorkerId)?.name, span(assignment!)].filter(Boolean).join(', ')}</small>
                  </span>
                  <em>{lengthOf(assignment!)}</em>
                </li>
              ))}
            </ol>
            {past.length > PAST_SHOWN && !allPast && <TextButton onClick={() => setAllPast(true)}>Show all {past.length}</TextButton>}
          </Card>
        )}
      </S.Below>

      <Foot>
        <TextButton onClick={() => navigate('/company/assets')}>See all equipment</TextButton>
      </Foot>

      {opened && !editing && (
        <MoveSheet
          key={opened.asset.id}
          tool={opened}
          jobs={jobs}
          workers={workers}
          move={move}
          forJob={job}
          onEdit={() => setEditing(opened.asset)}
          onSeeAll={() => navigate(`/company/assets/${opened.asset.id}/history`)}
          onClose={() => setOpenId(null)}
        />
      )}
      {editing && <EquipmentForm asset={editing} onClose={() => setEditing(null)} />}
    </>
  );
};
