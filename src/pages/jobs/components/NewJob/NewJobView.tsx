import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useMediaQuery, useTheme } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCanMutate } from '../../../../hooks';
import { useCompanyRole } from '../../../../contexts/CompanyRoleContext';
import { useSubscription } from '../../../../contexts/SubscriptionContext';
import { noJobsLeft } from '../../../../utils/planUsage';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatAddress } from '../../../../utils/googleGeocoding';
import * as J from '../JobOverview/JobOverview.styles';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { AddressLine } from './AddressLine';
import { CustomerLine } from './CustomerLine';
import { DetailsLine } from './DetailsLine';
import { DoNext } from './DoNext';
import { LineList } from './LineList';
import { LINES, shortNames, type LineKey } from './newJob';
import { SideCard } from './SideCard';
import { useLeave } from '../../../../hooks/useLeave';
import { useNewJob } from './useNewJob';
import { WorkersLine } from './WorkersLine';
import { NEW_WORKFLOW_PATH } from '../../../workflows/paths';
import * as S from './NewJob.styles';

const JOBS = '/company/jobs';
const NEW_TEMPLATE = '/company/jobs/templates?openAddModal=true';

/** Add a job: six lines, and a panel that says what to do next. Looks like the page of the job it makes. */
export const NewJob: React.FC = () => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();
  const job = useNewJob(Number(params.get('template')) || undefined);
  // Only to say how many steps each workflow has
  const { data: steps } = useQuery(queries.workflowSteps());
  const { customer, payer, workers, workerIds, says, done, open, started } = job;
  // Said before anything is filled in, not after pressing Create. The same request as the banner at the top.
  const { status } = useSubscription();
  const { canManageSubscription } = useCompanyRole();
  const { data: usage } = useQuery({ ...queries.usage(), enabled: canManageSubscription && status?.status != null });
  const full = noJobsLeft(usage);
  const stop = !canMutate ? (reason ?? 'Your subscription is inactive.') : full ? `You’ve added all ${usage?.jobsLimit} jobs your plan has this month. Move to a bigger plan to add more now, or wait until next month.` : null;

  const { leave, question } = useLeave(started, 'Leave this job?', 'It isn’t created yet, so what you filled in will be gone.');

  const create = async () => {
    try {
      const made = await job.create();
      if (!made) return;
      showSuccess('Job created');
      navigate(made.id ? `${JOBS}/${made.id}/details` : JOBS, { replace: true });
    } catch (error) {
      showError(extractErrorMessage(error, 'Couldn’t create the job. Please try again.'));
    }
  };

  const summary: Record<LineKey, string> = {
    customer: [customer?.name, payer && `${payer.name} pays`].filter(Boolean).join(', ') || 'Not chosen yet',
    type: job.template?.name || 'Not chosen yet',
    workflow: job.workflow?.name || (job.template || customer ? 'Needed' : 'Not chosen yet'),
    address: formatAddress(job.address) || 'No address yet',
    workers: shortNames(workers, workerIds) || 'Nobody yet',
    details: job.problems.length ? 'Needed' : says.length ? `${says[0]}${says.length > 1 ? ` and ${says.length - 1} more` : ''}` : job.boxesReady && !job.boxes.length ? 'Nothing to fill in' : 'Nothing yet',
  };
  const bodies: Record<LineKey, () => React.ReactNode> = {
    customer: () => <CustomerLine job={job} phone={phone} />,
    type: () => (
      <S.Options>
        {job.templates.map((template) => (
          <S.Option key={template.id} aria-pressed={template.id === job.template?.id} onClick={() => job.pickTemplate(template.id)}>
            <span className="words">
              <b>{template.name || 'No name'}</b>
              {(template.description || template.default) && <span className="more">{[template.default && 'Default', template.description].filter(Boolean).join(', ')}</span>}
            </span>
            {template.id === job.template?.id && <CheckRoundedIcon />}
          </S.Option>
        ))}
        <S.Option onClick={() => leave(NEW_TEMPLATE)}>
          <AddRoundedIcon />
          <span className="words">
            <b>Make a new job template</b>
          </span>
        </S.Option>
      </S.Options>
    ),
    workflow: () => (
      <S.Options>
        {job.workflows.map((workflow) => {
          const count = steps?.filter((step) => step.workflowId === workflow.id).length;
          const about = [workflow.id === job.primaryWorkflowId && 'Default', count != null && (count === 1 ? '1 step' : `${count || 'no'} steps`)].filter(Boolean).join(', ');
          return (
            <S.Option key={workflow.id} aria-pressed={workflow.id === job.workflow?.id} onClick={() => job.pickWorkflow(workflow.id)}>
              <span className="words">
                <b>{workflow.name || 'No name'}</b>
                {about && <span className="more">{about[0].toUpperCase() + about.slice(1)}</span>}
              </span>
              {workflow.id === job.workflow?.id && <CheckRoundedIcon />}
            </S.Option>
          );
        })}
        <S.Option onClick={() => leave(NEW_WORKFLOW_PATH)}>
          <AddRoundedIcon />
          <span className="words">
            <b>Make a new workflow</b>
          </span>
        </S.Option>
      </S.Options>
    ),
    address: () => <AddressLine job={job} phone={phone} />,
    workers: () => <WorkersLine job={job} onInvite={() => leave('/company/workers')} />,
    details: () => <DetailsLine job={job} />,
  };

  const lines = LINES.map(({ key, name }) => ({
    key,
    name,
    says: summary[key],
    done: done[key],
    needed: summary[key] === 'Needed',
    faces: key === 'workers' && workerIds.length > 0 && workerIds.slice(0, 3).map((id) => <WorkerFace key={id} id={id} worker={workers.find((worker) => worker.id === id)} />),
    body: bodies[key],
  }));
  const doneCount = LINES.filter((line) => done[line.key]).length;
  const canFill = !job.loading && !job.failed && job.templates.length > 0 && job.workflows.length > 0 && !stop;
  const panel = <DoNext job={job} blocked={stop} onCreate={() => void create()} />;

  return (
    <J.Page>
      <J.Header style={{ marginBottom: phone ? 14 : 22 }}>
        <J.BackButton onClick={() => leave(JOBS)} aria-label="Back to jobs">
          <ArrowBackRoundedIcon />
        </J.BackButton>
        <J.HeaderText>
          <J.Title>New job</J.Title>
          <J.Subtitle>{customer?.name ?? payer?.name ?? (phone ? 'Not saved yet' : 'Nothing is saved until you create it')}</J.Subtitle>
        </J.HeaderText>
      </J.Header>

      <J.Layout>
        <J.Column>
          {!phone && panel}
          <section aria-label="Job details">
            <J.StepsHead>
              <J.SectionTitle>Job details</J.SectionTitle>
              <J.Progress aria-hidden="true">
                {LINES.map((line, index) => (
                  <J.ProgressPart key={line.key} $state={index < doneCount ? 'done' : index === doneCount ? 'now' : 'next'} />
                ))}
              </J.Progress>
              <J.Count>
                {doneCount} of {LINES.length} done
              </J.Count>
            </J.StepsHead>
            <LineList lines={lines} open={open} onOpen={job.setOpen} loading={job.loading} disabled={!canFill} phone={phone} />
          </section>
        </J.Column>
        {wide && <SideCard customer={customer} payer={payer} address={job.address} lastJob={customer?.id != null ? job.lastJob : undefined} workflow={job.workflow} />}
      </J.Layout>
      {phone && panel}

      {question}
    </J.Page>
  );
};
