import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { leaveService } from '../../../../services/api/leave';
import type { JobResponse, LeaveRequestResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatRelativeTime } from '../../../../utils/formatRelativeTime';
import { shortDate } from '../../../../utils/shortDate';
import { sentenceOf, sortIntoLights, titleOf } from '../../../forms/components/TrafficLight/lights';
import { useRecentWorkflowActivity } from '../../dashboardQueries';
import { htmlToPlainText } from '../../../../utils/htmlToPlainText';
import { DayGrid } from './charts';
import { busiestDay, jobPath, nameOfJob, type Missing, type Week } from './homeRules';
import { isOpenJob } from '../../../../utils/openJobs';
import { Compared, BoxFailed, Loading, WorkerFace } from './homeParts';
import type { HomeData } from './useHome';
import { NEWEST } from './useHome';
import { useMoney } from './useMoney';
import * as S from './Home.styles';
import { plural } from '../../../../utils/words';

export const FromNewest: React.FC<{ jobs?: JobResponse[] }> = ({ jobs }) =>
  (jobs?.length ?? 0) >= NEWEST ? <S.Note sx={{ mt: 'auto', pt: 2, mb: 0 }}>From your newest {NEWEST} jobs</S.Note> : null;

const Go: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const navigate = useNavigate();
  return <S.Btn type="button" $look="soft" onClick={() => navigate(to)} sx={{ mt: 2, width: '100%' }}>{children}</S.Btn>;
};

const FEW_JOBS = 7;
export const JobsNow: React.FC<{ jobs?: JobResponse[]; running?: number; failed: boolean }> = ({ jobs, running, failed }) => {
  const navigate = useNavigate();
  const say = useMoney();
  if (!jobs) return <><S.Title><h2>Jobs running</h2></S.Title>{failed ? <BoxFailed /> : <Loading />}</>;
  const now = jobs.filter((job) => job.status === 'IN_PROGRESS' && !job.archived);
  const list = (now.length ? now : jobs.filter(isOpenJob)).slice(0, FEW_JOBS);
  return (
    <>
      <S.Title><h2>{now.length ? 'Jobs running' : 'Newest jobs'}</h2>{now.length > 0 && <span>{plural(running ?? now.length, 'job')}</span>}</S.Title>
      {list.length ? (
        <S.Rows>
          {list.map((job) => (
            <li key={job.id}>
              <S.RowButton onClick={() => navigate(jobPath(job.id))}>
                <S.RowText><b>{nameOfJob(job)}</b><small>{[job.templateName ?? job.workflowName, job.address?.postalCode || job.address?.city].filter(Boolean).join(', ') || `Job ${job.jobRef ?? job.id}`}</small></S.RowText>
                <S.Amount>{job.estimateTotalNet ? say(job.estimateTotalNet) : 'No price'}</S.Amount>
                <ChevronRightRoundedIcon />
              </S.RowButton>
            </li>
          ))}
        </S.Rows>
      ) : <S.Empty>No jobs yet. Press New job to add your first one.</S.Empty>}
      <Go to="/company/jobs">See all jobs</Go>
    </>
  );
};

export const BusyDays: React.FC<{ weeks: Week[]; jobs?: JobResponse[]; failed?: boolean; more?: boolean }> = ({ weeks, jobs, failed, more }) => {
  const day = busiestDay(weeks);
  const [before, now] = weeks.slice(-2);
  return (
    <>
      <S.Title><h2>Your busiest days</h2></S.Title>
      {!jobs ? (failed ? <BoxFailed /> : <Loading />) : (
        <>
          <S.Say>{day ? `Most jobs come on ${day}s` : 'No jobs added lately'}</S.Say>
          <S.Note sx={{ mt: 1 }}>Jobs added each day</S.Note>
          <DayGrid weeks={weeks} />
          {more && <Compared title="Jobs added" now={now.total} before={before.total} nowText={`${now.total} this week`} beforeText={`${before.total} last week`} />}
        </>
      )}
      <FromNewest jobs={jobs} />
    </>
  );
};

export const Happened: React.FC = () => {
  const navigate = useNavigate();
  const activity = useRecentWorkflowActivity(true);
  return (
    <>
      <S.Title><h2>What happened</h2></S.Title>
      {activity.isLoading ? <Loading /> : activity.isError && !activity.data ? <BoxFailed onRetry={() => void activity.refetch()} /> : activity.data?.length ? (
        <S.Rows>
          {activity.data.map((one, i) => (
            <li key={one.id ?? i}>
              <S.RowButton onClick={() => navigate(jobPath(one.jobId, 'activity-log'))}>
                <WorkerFace size={36} worker={{ id: one.actorUsername?.length ?? 0, name: one.actorUsername }} />
                <S.RowText><b>{(one.message && htmlToPlainText(one.message)) || one.stepName}</b><small>{[`Job ${one.jobRef}`, one.message && one.stepName, one.actorUsername, formatRelativeTime(one.updatedAt)].filter(Boolean).join(', ')}</small></S.RowText>
              </S.RowButton>
            </li>
          ))}
        </S.Rows>
      ) : <S.Empty>Nothing yet. When your team works on a job, you will see it here.</S.Empty>}
    </>
  );
};

export const Tools: React.FC<{ tools: HomeData['tools']; failed: boolean }> = ({ tools, failed }) => {
  const say = useMoney();
  return (
    <>
      <S.Title><h2>Equipment</h2></S.Title>
      {!tools ? (failed ? <BoxFailed /> : <Loading rows={2} />) : tools.totalAssets ? (
        <>
          <S.Number3><span><b>{tools.availableAssets ?? 0}</b>here</span><span><b>{tools.assetsInUse ?? 0}</b>out</span></S.Number3>
          <S.Rows>
            <li><S.RowLine><S.RowText><b>Worth today</b><small>After losing value with age</small></S.RowText><S.Amount>{say(tools.totalCurrentValue)}</S.Amount></S.RowLine></li>
            <li><S.RowLine><S.RowText><b>What you paid</b><small>{plural(tools.totalAssets, 'tool')}</small></S.RowText><S.Amount>{say(tools.totalPurchaseValue)}</S.Amount></S.RowLine></li>
          </S.Rows>
        </>
      ) : <S.Empty>No equipment yet. Add your tools to see who has them.</S.Empty>}
      <Go to="/company/assets">See who has what</Go>
    </>
  );
};

const NOBODY = new Set<number>();
export const FormsNow: React.FC = () => {
  const navigate = useNavigate();
  const forms = useQuery(queries.formSubmissions());
  const lights = sortIntoLights(forms.data ?? [], NOBODY);
  const list = [...lights.look, ...lights.wait].slice(0, 6);
  return (
    <>
      <S.Title><h2>Forms</h2></S.Title>
      {forms.isLoading ? <Loading /> : forms.isError && !forms.data ? <BoxFailed onRetry={() => void forms.refetch()} /> : (
        <>
          <S.Number3><span className={lights.look.length ? 'bad' : undefined}><b>{lights.look.length}</b>to look at</span><span><b>{lights.wait.length}</b>waiting</span><span><b>{lights.done.length}</b>done</span></S.Number3>
          {list.length ? (
            <S.Rows>{list.map((form) => <li key={form.id}><S.RowButton onClick={() => navigate(`/company/forms/submissions/${form.id}`)}><S.RowText><b>{titleOf(form)}</b><small>{sentenceOf(form, NOBODY)}</small></S.RowText><ChevronRightRoundedIcon /></S.RowButton></li>)}</S.Rows>
          ) : <S.Empty>Nothing is waiting for you.</S.Empty>}
        </>
      )}
      <Go to="/company/forms">See all forms</Go>
    </>
  );
};

export const Certificates: React.FC<{ list: HomeData['certificates']; failed: boolean }> = ({ list, failed }) => {
  const navigate = useNavigate();
  return (
    <>
      <S.Title><h2>Certificates</h2><span>Ending in the next 30 days</span></S.Title>
      {!list ? (failed ? <BoxFailed /> : <Loading />) : list.length ? (
        <S.Rows>
          {[...list].sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry).slice(0, 8).map((one) => (
            <li key={one.certificateId}>
              <S.RowButton onClick={() => navigate(`/company/workers/${one.workerId}`)}>
                <WorkerFace worker={{ id: one.workerId, name: one.workerName }} />
                <S.RowText><b>{one.name}, {one.workerName}</b><small className={one.daysUntilExpiry <= 14 ? 'bad' : undefined}>{one.daysUntilExpiry < 0 ? 'Has ended' : one.daysUntilExpiry === 0 ? 'Ends today' : `Ends in ${plural(one.daysUntilExpiry, 'day')}`}, {shortDate(one.expiryDate)}</small></S.RowText>
                <ChevronRightRoundedIcon />
              </S.RowButton>
            </li>
          ))}
        </S.Rows>
      ) : <S.Empty><CheckCircleRoundedIcon sx={{ mx: 'auto', mb: 1, fontSize: 40, color: 'var(--now)' }} />Nothing ends in the next 30 days.</S.Empty>}
      <Go to="/company/compliance">See all certificates</Go>
    </>
  );
};

const span = (request: LeaveRequestResponse) => (request.startDate === request.endDate ? shortDate(request.startDate) : `${shortDate(request.startDate)} to ${shortDate(request.endDate)}`);
export const TimeOff: React.FC<{ leave: HomeData['leave']; failed: boolean; now: Date }> = ({ leave, failed, now }) => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const [saving, setSaving] = useState<number>();
  if (!leave) return <><S.Title><h2>Time off</h2></S.Title>{failed ? <BoxFailed /> : <Loading />}</>;
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const asking = leave.filter((one) => one.status === 'PENDING');
  const soon = leave.filter((one) => one.status === 'APPROVED' && one.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));

  const agree = async (request: LeaveRequestResponse) => {
    setSaving(request.id);
    try {
      await leaveService.approveLeaveRequest(request.id);
      showSuccess(`${request.workerName ?? 'They'} can have the time off`);
    } catch (error) {
      showError(extractErrorMessage(error, 'That didn’t save. Please try again.'));
    } finally {
      setSaving(undefined);
    }
  };

  return (
    <>
      <S.Title><h2>Time off</h2>{asking.length > 0 && <span>{asking.length} asking</span>}</S.Title>
      {asking.length > 0 && (
        <S.Rows sx={{ mb: 3 }}>
          {asking.slice(0, 4).map((one) => (
            <li key={one.id}>
              <S.RowLine sx={{ flexWrap: 'wrap' }}>
                <WorkerFace worker={{ id: one.workerId, name: one.workerName }} />
                <S.RowText sx={{ minWidth: 150 }}><b>{one.workerName}</b><small>{span(one)}</small></S.RowText>
                <S.Answer>
                  <S.Btn type="button" $look="lime" disabled={saving !== undefined} onClick={() => void agree(one)}>Yes</S.Btn>
                  <S.Btn type="button" $look="soft" onClick={() => navigate('/company/leave-requests')}>No</S.Btn>
                </S.Answer>
              </S.RowLine>
            </li>
          ))}
        </S.Rows>
      )}
      <S.Title><h2>Who is off soon</h2></S.Title>
      {soon.length ? (
        <S.Rows>{soon.slice(0, 6).map((one) => <li key={one.id}><S.RowLine><WorkerFace worker={{ id: one.workerId, name: one.workerName }} /><S.RowText><b>{one.workerName}</b><small>{one.startDate <= today ? `Off now, until ${shortDate(one.endDate)}` : span(one)}</small></S.RowText></S.RowLine></li>)}</S.Rows>
      ) : <S.Empty>Nobody is off soon.</S.Empty>}
      <Go to="/company/leave-requests">See all time off</Go>
    </>
  );
};

export const MissingDetails: React.FC<{ missing: Missing[]; jobs?: JobResponse[] }> = ({ missing, jobs }) => {
  const navigate = useNavigate();
  const [all, setAll] = useState(false);
  return (
    <>
      <S.Title><h2>Missing details</h2><span>{plural(missing.length, 'job')}</span></S.Title>
      {missing.length ? (
        <>
          <S.Note>Fill these in so nothing gets forgotten.</S.Note>
          <S.Rows>
            {(all ? missing : missing.slice(0, 7)).map(({ job, what, fix, path }) => (
              <li key={job.id}><S.RowLine><S.RowText><b>{nameOfJob(job)}</b><small>{what}</small></S.RowText><S.Btn type="button" onClick={() => navigate(path)} sx={{ flex: 'none', minWidth: 138, px: 1.5 }}>{fix}</S.Btn></S.RowLine></li>
            ))}
          </S.Rows>
          {missing.length > 7 && <S.Btn type="button" $look="soft" onClick={() => setAll(!all)} sx={{ mt: 2, width: '100%' }}>{all ? 'Show less' : `See all ${missing.length}`}</S.Btn>}
        </>
      ) : <S.Empty>Every job has its details.</S.Empty>}
      <FromNewest jobs={jobs} />
    </>
  );
};
