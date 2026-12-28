import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { FormTemplateRequest, JobResponse, WorkerResponse } from '../../../../services/api';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { PickList, type PickOption } from '../../../../components/UI/PickList/PickList';
import * as S from './TrafficLight.styles';
import { firstName } from '../../../../utils/words';

const LAST_FORM = 'workfloow.forms.lastSent';
const NO_JOB = 0;
const PEOPLE_SHOWN = 4;

const lastForm = () => {
  try {
    return Number(localStorage.getItem(LAST_FORM)) || undefined;
  } catch {
    return undefined;
  }
};
const rememberForm = (template: FormTemplateRequest) => {
  try {
    // Changing a form gives it a new id, but the first version's id stays the same
    localStorage.setItem(LAST_FORM, String(template.parentTemplateId ?? template.id));
  } catch {
    // Only a convenience
  }
};

interface FormSendBarProps {
  templates: FormTemplateRequest[];
  workers: WorkerResponse[];
  jobs: JobResponse[];
  busy: boolean;
  onSend: (template: FormTemplateRequest, worker: WorkerResponse, job?: JobResponse) => void;
  onMakeForm: () => void;
}

/** "Send a Van check for Job 36 to Andrew": two choices in a sentence, then one tap on a name. */
export const FormSendBar: React.FC<FormSendBarProps> = ({ templates, workers, jobs, busy, onSend, onMakeForm }) => {
  const navigate = useNavigate();
  const [picked, setPicked] = useState<number | undefined>(lastForm);
  const [jobRef, setJobRef] = useState(NO_JOB);
  const [list, setList] = useState<{ name: 'form' | 'job' | 'person'; anchor: HTMLElement } | null>(null);

  const template = templates.find((t) => t.id === picked || (picked !== undefined && t.parentTemplateId === picked)) ?? templates[0];
  const formOptions = useMemo(() => templates.map((t) => ({ value: t.id!, label: t.name || 'Form' })), [templates]);
  const jobOptions = useMemo<PickOption[]>(
    () => [{ value: NO_JOB, label: 'No job' }, ...jobs.filter((j) => j.jobRef).map((j) => ({ value: j.jobRef!, label: [`Job ${j.jobRef}`, j.customerName].filter(Boolean).join(', ') }))],
    [jobs]
  );
  const personOptions = useMemo(() => workers.map((w) => ({ value: w.id!, label: w.name || 'Worker' })), [workers]);
  const shown = workers.length > PEOPLE_SHOWN + 1 ? workers.slice(0, PEOPLE_SHOWN) : workers;

  if (!template) {
    return (
      <S.SendBar aria-label="Send a form">
        <S.Prompt>Make your first form, then send it to your team.</S.Prompt>
        <S.BarButton onClick={onMakeForm}>Make a form</S.BarButton>
      </S.SendBar>
    );
  }

  const send = (worker?: WorkerResponse) => {
    if (!worker) return;
    rememberForm(template);
    onSend(template, worker, jobs.find((job) => job.jobRef === jobRef));
  };
  const close = () => setList(null);
  const open = (name: 'form' | 'job' | 'person') => (e: React.MouseEvent<HTMLElement>) => setList({ name, anchor: e.currentTarget });
  const anchorOf = (name: string) => (list?.name === name ? list.anchor : null);

  return (
    <S.SendBar aria-label="Send a form">
      <p className="sentence">
        <span>Send</span>
        <S.Blank aria-haspopup="menu" aria-label={`Form: ${template.name}`} onClick={open('form')}>
          <span className="value">{template.name}</span>
          <ExpandMoreRoundedIcon />
        </S.Blank>
        <span>for</span>
        <S.Blank aria-haspopup="menu" aria-label={`Job: ${jobRef ? `Job ${jobRef}` : 'No job'}`} onClick={open('job')}>
          <span className="value">{jobRef ? `Job ${jobRef}` : 'no job'}</span>
          <ExpandMoreRoundedIcon />
        </S.Blank>
        <span>to</span>
      </p>
      <S.People>
        {shown.map((worker) => (
          <S.PersonButton key={worker.id} disabled={busy} aria-label={`Send to ${worker.name}`} onClick={() => send(worker)}>
            <FormFace worker={worker} id={worker.id} size={42} />
            {firstName(worker.name)}
          </S.PersonButton>
        ))}
        {shown.length < workers.length && (
          <S.PersonButton className="more" disabled={busy} aria-haspopup="menu" onClick={open('person')}>
            More people
          </S.PersonButton>
        )}
        {workers.length === 0 && <S.BarButton onClick={() => navigate('/company/workers')}>Add a worker first</S.BarButton>}
      </S.People>

      <PickList anchor={anchorOf('form')} options={formOptions} value={template.id} searchLabel="Search forms" onClose={close} onPick={(id) => { setPicked(id); close(); }} />
      <PickList anchor={anchorOf('job')} options={jobOptions} value={jobRef} searchLabel="Search jobs" onClose={close} onPick={(ref) => { setJobRef(ref); close(); }} />
      <PickList anchor={anchorOf('person')} options={personOptions} searchLabel="Search people" onClose={close} onPick={(id) => { close(); send(workers.find((w) => w.id === id)); }} />
    </S.SendBar>
  );
};
