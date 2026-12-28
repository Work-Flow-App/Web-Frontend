import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NextPanel, type NextStep } from './NextPanel';
import { shortNames } from './newJob';
import { shortDate } from '../../../../utils/shortDate';
import type { NewJobState } from './useNewJob';

/** The dark panel: the one thing to do now, and the Create button once nothing is missing. */
export const DoNext: React.FC<{ job: NewJobState; blocked: string | null; onCreate: () => void }> = ({ job, blocked, onCreate }) => {
  const navigate = useNavigate();
  const [filling, setFilling] = useState(false);
  const { lastJob, lastTemplate, problems, workers, workerIds } = job;

  const ask = (): NextStep => {
    if (blocked) return { title: 'You can’t add jobs right now', text: blocked, main: { label: 'See your plan', onClick: () => navigate('/subscribe') } };
    if (job.failed) return { title: 'Couldn’t load everything', text: 'Check your connection and try again.', main: { label: 'Try again', onClick: job.retry } };
    if (!job.loading && !job.templates.length) {
      return { title: 'First make a job template', text: 'It decides what you fill in for every job. It takes about a minute.', main: { label: 'Make it now', onClick: () => navigate('/company/jobs/templates') } };
    }
    if (!job.loading && !job.workflows.length) {
      return { title: 'First make a workflow', text: 'Every job needs one. It’s the list of steps your workers follow.', main: { label: 'Make it now', onClick: () => navigate('/company/workflows?openAddModal=true') } };
    }
    if (!job.done.customer) return { title: 'Who is this job for?', text: 'Choose a customer, or type a new name.' };
    // Someone new, still being typed in: that line has a Next button of its own
    if (job.open === 'customer' && job.customer && job.customer.id == null) return { title: `${job.customer.name} is new`, text: 'Add a phone number or email if you have it, then tap Next.' };
    if (job.offerLast && lastJob) {
      const went = shortNames(workers, lastJob.assignedWorkerIds);
      const fill = async () => {
        setFilling(true);
        await job.copyLast().catch(() => undefined);
        setFilling(false);
      };
      return {
        title: 'Same job as last time?',
        text: `${lastTemplate?.name ?? 'Job'} on ${shortDate(lastJob.createdAt)}.${went ? ` ${went} went.` : ''}`,
        main: { label: filling ? 'Filling in' : 'Yes, fill it in', onClick: fill },
        other: {
          label: 'No, something new',
          onClick: () => {
            job.skipLast();
            if (!job.done[job.open ?? 'customer']) return;
            job.next('customer');
          },
        },
      };
    }
    if (!job.template) return { title: 'Which job template?', text: 'It decides what to fill in for this job.', main: job.open === 'type' ? undefined : { label: 'Choose a template', onClick: () => job.setOpen('type') } };
    if (!job.workflow) return { title: 'Which workflow?', text: 'Every job needs one, and it can’t be changed later.', main: job.open === 'workflow' ? undefined : { label: 'Choose a workflow', onClick: () => job.setOpen('workflow') } };
    if (problems.length) {
      const [{ box, text }] = problems;
      return {
        title: text === 'Needed' ? `${box.label} is needed` : `${box.label} can only be a number`,
        text: problems.length > 1 ? `And ${problems.length - 1} more. Then the job is ready to create.` : 'Then the job is ready to create.',
        main: job.open === 'details' ? undefined : { label: 'Fill it in', onClick: () => job.setOpen('details') },
      };
    }
    if (!job.ready) return { title: 'One moment', text: 'Getting the job template ready.' };
    const going = shortNames(workers, workerIds);
    return {
      title: 'Ready to create',
      text: `${job.copied ? 'Check that everything is still right. ' : ''}${going ? `${going} will see it on their phone.` : 'Nobody is going yet. You can choose now or later.'}`,
      main: { label: job.creating ? 'Creating' : 'Create job', onClick: onCreate },
    };
  };

  return <NextPanel step={ask()} busy={job.creating || filling} />;
};
