import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, IconButton } from '@mui/material';
import type { SvgIconComponent } from '@mui/icons-material';
import AddBusinessRoundedIcon from '@mui/icons-material/AddBusinessRounded';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import EngineeringRoundedIcon from '@mui/icons-material/EngineeringRounded';
import FileCopyRoundedIcon from '@mui/icons-material/FileCopyRounded';
import HandymanRoundedIcon from '@mui/icons-material/HandymanRounded';
import MailRoundedIcon from '@mui/icons-material/MailRounded';
import NoteAddRoundedIcon from '@mui/icons-material/NoteAddRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import PostAddRoundedIcon from '@mui/icons-material/PostAddRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import RequestQuoteRoundedIcon from '@mui/icons-material/RequestQuoteRounded';
import type { JobResponse } from '../../../../services/api';
import type { QuickActionConfig, QuickActionId } from '../../dashboardPreferences';
import { jobPath, nameOfJob } from './homeRules';
import { hasNobody, isOpenJob } from '../../../../utils/openJobs';
import { Loading } from './homeParts';
import { useMoney } from './useMoney';
import * as S from './Home.styles';

const ICONS: Record<QuickActionId, SvgIconComponent> = {
  make_quote: RequestQuoteRoundedIcon,
  make_invoice: ReceiptLongRoundedIcon,
  choose_worker: EngineeringRoundedIcon,
  write_message: ChatRoundedIcon,
  create_submission: AssignmentTurnedInRoundedIcon,
  hand_out: HandymanRoundedIcon,
  add_customer: PersonAddRoundedIcon,
  add_worker: MailRoundedIcon,
  add_client: AddBusinessRoundedIcon,
  add_asset: PostAddRoundedIcon,
  create_form: NoteAddRoundedIcon,
  new_workflow: AccountTreeRoundedIcon,
  create_template: FileCopyRoundedIcon,
};

/** These four need a job first, so they ask which one. */
export type PickId = 'make_quote' | 'make_invoice' | 'choose_worker' | 'write_message';
const PICKS: Record<PickId, { title: string; tab?: string; empty: string; jobs: (jobs: JobResponse[]) => JobResponse[] }> = {
  make_quote: {
    title: 'Which job needs a quote?',
    tab: 'estimate',
    empty: 'Every open job has a price already.',
    jobs: (jobs) => jobs.filter((job) => isOpenJob(job) && !job.estimateTotalNet),
  },
  make_invoice: {
    title: 'Which job is it for?',
    tab: 'estimate',
    empty: 'No jobs with a price yet. Make a quote first.',
    // Finished work comes first, as that is what usually gets invoiced
    jobs: (jobs) => jobs.filter((job) => job.estimateTotalNet && !job.archived && job.status !== 'CANCELLED').sort((a, b) => Number(b.status === 'COMPLETED') - Number(a.status === 'COMPLETED')),
  },
  choose_worker: {
    title: 'Which job needs someone?',
    empty: 'Every open job has someone going.',
    jobs: (jobs) => jobs.filter((job) => isOpenJob(job) && hasNobody(job)),
  },
  write_message: { title: 'Which job is it about?', tab: 'step-activity', empty: 'You have no open jobs.', jobs: (jobs) => jobs.filter(isOpenJob) },
};
const isPick = (id: QuickActionId): id is PickId => id in PICKS;

const PATHS: Record<Exclude<QuickActionId, PickId>, string> = {
  create_submission: '/company/forms?tab=my-forms',
  hand_out: '/company/assets',
  add_customer: '/company/customers?openAddModal=true',
  add_worker: '/company/workers?openAddModal=true',
  add_client: '/company/clients?openAddModal=true',
  add_asset: '/company/assets?openAddModal=true',
  create_form: '/company/forms?openAddModal=true',
  new_workflow: '/company/workflows?openAddModal=true',
  create_template: '/company/jobs/templates?openAddModal=true',
};

const FIND_FROM = 8;

/** Asks which job, then goes straight to the right page of it */
export const JobPicker: React.FC<{ pick: PickId | null; jobs?: JobResponse[]; failed: boolean; onClose: () => void }> = ({ pick, jobs, failed, onClose }) => {
  const navigate = useNavigate();
  const say = useMoney();
  const [text, setText] = useState('');
  // Keeps the words in place while the window fades out
  const [last, setLast] = useState<PickId>('make_quote');
  if (pick && pick !== last) setLast(pick);
  const { title, tab, empty, jobs: choose } = PICKS[pick ?? last];
  const all = choose(jobs ?? []);
  const wanted = text.trim().toLowerCase();
  const shown = wanted ? all.filter((job) => `${nameOfJob(job)} ${job.jobRef ?? ''} ${job.templateName ?? ''} ${job.address?.postalCode ?? ''} ${job.address?.city ?? ''}`.toLowerCase().includes(wanted)) : all;

  return (
    <Dialog open={pick !== null} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="pick-job" slotProps={{ transition: { onExited: () => setText('') }, paper: { sx: { borderRadius: '28px', backgroundImage: 'none' } } }}>
      <S.PickWindow>
        <header>
          <span><h2 id="pick-job">{title}</h2></span>
          <IconButton onClick={onClose} aria-label="Close" sx={{ width: 44, height: 44, color: 'inherit' }}><CloseRoundedIcon /></IconButton>
        </header>
        {all.length > FIND_FROM && <S.Find value={text} onChange={(event) => setText(event.target.value)} placeholder="Find a job" inputProps={{ 'aria-label': 'Find a job' }} />}
        {!jobs && !failed ? <Loading rows={3} /> : shown.length ? (
          <S.PickRows>
            {shown.map((job) => (
              <S.RowButton key={job.id} onClick={() => navigate(jobPath(job.id, tab))}>
                <S.RowText>
                  <b>{nameOfJob(job)}</b>
                  <small>{[`Job ${job.jobRef ?? job.id}`, job.templateName, job.address?.postalCode || job.address?.city].filter(Boolean).join(', ')}</small>
                </S.RowText>
                {Boolean(job.estimateTotalNet) && <S.Amount>{say(job.estimateTotalNet)}</S.Amount>}
                <ChevronRightRoundedIcon />
              </S.RowButton>
            ))}
          </S.PickRows>
        ) : (
          <S.Empty>{failed && !jobs ? 'Your jobs didn’t load. Refresh the page to try again.' : wanted ? `No job matches “${text.trim()}”.` : empty}</S.Empty>
        )}
        <S.Btn type="button" $look="soft" onClick={() => navigate('/company/jobs')} sx={{ mt: 1.5, flex: 'none' }}>See all jobs</S.Btn>
      </S.PickWindow>
    </Dialog>
  );
};

export const QuickRow: React.FC<{ actions: QuickActionConfig[]; jobs?: JobResponse[]; onPick: (id: PickId) => void }> = ({ actions, jobs, onPick }) => {
  const navigate = useNavigate();
  if (!actions.length) return null;
  const nobody = PICKS.choose_worker.jobs(jobs ?? []).length;
  return (
    <S.Quick aria-label="Quick buttons">
      {actions.map(({ id, label }) => {
        const Icon = ICONS[id];
        return (
          <S.QuickButton key={id} onClick={() => (isPick(id) ? onPick(id) : navigate(PATHS[id]))}>
            <span>
              <Icon />
              {id === 'choose_worker' && nobody > 0 && <S.Badge title={`${nobody} with nobody`}>{nobody}</S.Badge>}
            </span>
            <span>{label}</span>
          </S.QuickButton>
        );
      })}
    </S.Quick>
  );
};
