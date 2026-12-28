import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery, useTheme } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCanMutate } from '../../../../hooks';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatAddress } from '../../../../utils/googleGeocoding';
import * as J from '../JobOverview/JobOverview.styles';
import { AddressLine } from './AddressLine';
import { CustomerLine } from './CustomerLine';
import { DetailsLine } from './DetailsLine';
import { LineList, type Line } from './LineList';
import { namesOf } from './newJob';
import { NextPanel, type NextStep } from './NextPanel';
import { SideCard } from './SideCard';
import { useEditJob } from './useEditJob';
import { useLeave } from '../../../../hooks/useLeave';
import * as S from './NewJob.styles';

const JOBS = '/company/jobs';
/** More names than this don't fit in the panel */
const NAMED = 3;

type EditKey = 'customer' | 'address' | 'details';

/** Change a job: the same lines as when it was added, without the ones that can't change. */
export const EditJob: React.FC<{ jobId: number }> = ({ jobId }) => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const wide = useMediaQuery(theme.breakpoints.up('md'));
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();
  const edit = useEditJob(jobId);
  const { job, lines, changed, says } = edit;
  const { customer, payer, address, problems, boxes } = lines;
  const page = `${JOBS}/${jobId}/details`;
  const { leave, question } = useLeave(changed.length > 0, 'Leave without saving?', 'What you changed will be gone. The job stays as it was.');

  const back = () => {
    // The list marks the job you came from
    localStorage.setItem('highlightJobId', String(jobId));
    leave(JOBS);
  };
  const save = async () => {
    try {
      if (!(await edit.save())) return;
      showSuccess('Job saved');
      navigate(page, { replace: true });
    } catch (error) {
      showError(extractErrorMessage(error, 'Couldn’t save the job. Please try again.'));
    }
  };

  const step = (): NextStep => {
    if (!canMutate) return { title: 'You can’t change jobs right now', text: reason ?? 'Your subscription is inactive.', main: { label: 'See your plan', onClick: () => navigate('/subscribe') } };
    if (edit.failed) return { title: 'Couldn’t load this job', text: 'It may be gone, or your connection dropped.', main: { label: 'Try again', onClick: edit.retry } };
    if (problems.length) {
      const [{ box, text }] = problems;
      return {
        title: text === 'Needed' ? `${box.label} can’t be empty` : `${box.label} can only be a number`,
        text: 'Then you can save.',
        main: edit.open === 'details' ? undefined : { label: 'Fill it in', onClick: () => lines.setOpen('details') },
        other: { label: 'Undo', onClick: edit.undo },
      };
    }
    if (!changed.length) return { title: 'What do you want to change?', text: 'Tap a line to open it.' };
    const named = changed.length > NAMED ? [...changed.slice(0, NAMED - 1), `${changed.length - NAMED + 1} more`] : changed;
    return {
      title: 'Save your changes?',
      text: `You changed: ${namesOf(named)}.`,
      main: { label: edit.saving ? 'Saving' : 'Save changes', onClick: save },
      other: { label: 'Undo', onClick: edit.undo },
    };
  };

  const all: Line<EditKey>[] = [
    {
      key: 'customer',
      name: 'Customer',
      says: [customer?.name, payer && `${payer.name} pays`].filter(Boolean).join(', ') || 'Not chosen yet',
      done: Boolean(customer || payer),
      body: () => <CustomerLine job={lines} phone={phone} />,
    },
    { key: 'address', name: 'Address', says: formatAddress(address) || 'No address yet', done: Boolean(address), body: () => <AddressLine job={lines} phone={phone} /> },
    {
      key: 'details',
      name: 'Details',
      says: problems.length ? 'Needed' : says.length ? `${says[0]}${says.length > 1 ? ` and ${says.length - 1} more` : ''}` : lines.boxesReady && !boxes.length ? 'Nothing to fill in' : 'Nothing yet',
      done: says.length > 0 && !problems.length,
      needed: problems.length > 0,
      body: () => <DetailsLine job={lines} />,
    },
  ];

  const panel = <NextPanel step={step()} busy={edit.saving} />;
  const name = job ? `Job ${job.jobRef ?? jobId}` : 'Job';

  return (
    <J.Page>
      <J.Header style={{ marginBottom: phone ? 14 : 22 }}>
        <J.BackButton onClick={back} aria-label="Back to jobs">
          <ArrowBackRoundedIcon />
        </J.BackButton>
        <J.HeaderText>
          <J.Title>Edit {name}</J.Title>
          <J.Subtitle>{job?.templateName ?? customer?.name}</J.Subtitle>
        </J.HeaderText>
        <J.QuietButton onClick={() => leave(page)}>Open job</J.QuietButton>
      </J.Header>

      <J.Layout>
        <J.Column>
          {!phone && panel}
          {!edit.failed && (
            <section aria-label="Job details">
              <J.StepsHead>
                <J.SectionTitle>Job details</J.SectionTitle>
                {changed.length > 0 && <J.Count>{changed.length === 1 ? '1 change' : `${changed.length} changes`}</J.Count>}
              </J.StepsHead>
              <LineList lines={all} open={edit.open as EditKey | null} onOpen={lines.setOpen} loading={edit.loading} disabled={edit.loading || !canMutate} phone={phone} />
              <S.Quiet style={{ margin: '14px 4px 0' }}>The template of a job can’t change. Workers are chosen for each step, on the job’s own page.</S.Quiet>
            </section>
          )}
        </J.Column>
        {wide && job && <SideCard customer={customer} payer={payer} address={address} template={lines.template} />}
      </J.Layout>
      {phone && panel}
      {question}
    </J.Page>
  );
};
