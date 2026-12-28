import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { formService } from '../../../../services/api';
import type { FormSubmissionResponse, FormTemplateRequest, JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { PickList } from '../../../../components/UI/PickList/PickList';
import { ProblemCard } from '../../../forms/components/TrafficLight/ProblemCard';
import { useCheckForm } from '../../../forms/components/TrafficLight/useCheckForm';
import { useSendForm } from '../../../forms/components/TrafficLight/useSendForm';
import { isFinished, lightOf, problemsOf, progressOf, titleOf } from '../../../forms/components/TrafficLight/lights';
import { Problems, Strong } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { NeededForms } from './NeededForms';
import { missingForms, sendable, summaryOf, teamFirst } from './stamps';
import { useNeededForms } from './useNeededForms';
import * as S from './JobForms.styles';
import { firstName } from '../../../../utils/words';

const PEOPLE_SHOWN = 5;

/** What is open under the stamps: a form that was sent, or one about to be */
type Open = { form: number } | { send: number } | null;

/** The job's forms as a stamp card: a stamp for each one that is in, a dashed circle for each one missing. */
export const JobForms: React.FC<{ job: JobResponse }> = ({ job }) => {
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const jobId = job.id ?? 0;
  const jobForms = useQuery({ ...queries.jobForms(jobId), enabled: jobId > 0 });
  const templates = useQuery(queries.formTemplates());
  const { data: workers = [] } = useQuery(queries.workers());
  const { checkedHere, checking, check } = useCheckForm();
  const { needed, toggle } = useNeededForms();
  const [open, setOpen] = useState<Open>(null);
  const [list, setList] = useState<{ name: 'form' | 'person'; anchor: HTMLElement } | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { busy, reminded, sendNew, sendSaved, remind } = useSendForm(() => setOpen(null));
  const belowRef = useRef<HTMLDivElement>(null);

  const forms = useMemo(() => [...(jobForms.data ?? [])].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)), [jobForms.data]);
  const all = useMemo(() => templates.data ?? [], [templates.data]);
  const offered = useMemo(() => sendable(all), [all]);
  const missing = useMemo(() => missingForms(all, forms, needed), [all, forms, needed]);
  const team = useMemo(() => teamFirst(workers, job.assignedWorkerIds), [workers, job.assignedWorkerIds]);
  const workerOf = (form: FormSubmissionResponse) => workers.find((w) => w.id === form.workerId);

  const finished = forms.filter(isFinished);
  const summary = summaryOf(forms, missing.length, checkedHere);
  const openForm = open && 'form' in open ? forms.find((f) => f.id === open.form) : undefined;
  const sending = open && 'send' in open ? offered.find((t) => t.id === open.send) : undefined;
  const openKey = openForm ? `form-${openForm.id}` : sending ? `send-${sending.id}` : '';

  useEffect(() => {
    if (openKey) belowRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [openKey]);

  if (jobForms.isPending || templates.isPending) return <Loader size={40} centered minHeight="200px" />;
  if (!jobForms.data) {
    return (
      <Problems>
        <p>Couldn’t load this job’s forms.</p>
        <Strong onClick={() => void jobForms.refetch()}>Try again</Strong>
      </Problems>
    );
  }

  const seeForm = (form: FormSubmissionResponse) => navigate(`/company/forms/submissions/${form.id}`);

  const downloadAll = async () => {
    setDownloading(true);
    try {
      for (const form of finished) await formService.downloadPdf(form.id!, `${titleOf(form)}${job.jobRef ? ` Job ${job.jobRef}` : ''}.pdf`);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't make every PDF. Please try again."));
    } finally {
      setDownloading(false);
    }
  };

  const stampOf = (form: FormSubmissionResponse) => {
    const status = (form.status ?? '').toUpperCase();
    const who = firstName(form.workerName, 'Someone');
    const bad = lightOf(form, checkedHere) === 'look';
    if (bad) return { bad, circle: <S.No className="circle">No</S.No>, about: `${who}, look at this`, expands: true };
    if (isFinished(form)) {
      const about = problemsOf(form).length > 0 ? 'Checked' : who;
      return { bad, circle: <S.Done className="circle"><CheckRoundedIcon /></S.Done>, about, expands: false };
    }
    const { answered, total } = progressOf(form);
    const about = status === 'SENT' ? `${who}, not started` : status === 'IN_PROGRESS' ? `${who}, ${answered} of ${total}` : 'Not sent yet';
    return {
      bad,
      circle: (
        <S.Ring className="circle" $part={status === 'IN_PROGRESS' && total ? (answered / total) * 100 : 0}>
          <span>
            <FormFace worker={workerOf(form)} id={form.workerId} name={form.workerName} size={62} />
          </span>
        </S.Ring>
      ),
      about,
      expands: status !== 'IN_PROGRESS',
    };
  };

  const toggleOpen = (next: NonNullable<Open>, key: string) => setOpen(openKey === key ? null : next);
  const askWho = (template: FormTemplateRequest) => toggleOpen({ send: template.id! }, `send-${template.id}`);
  const send = (id: number) => {
    const worker = team.find((w) => w.id === id);
    if (sending && worker) void sendNew(sending, worker, job);
  };

  return (
    <div>
      <S.Card $complete={summary.complete} aria-label="Forms for this job">
        <S.Head $complete={summary.complete}>
          <div>
            <h2>{summary.title}</h2>
            <p>{offered.length === 0 ? 'Make a form first, then you can send it from here.' : summary.hint}</p>
          </div>
          {offered.length === 0 ? (
            <S.HeadButton $strong onClick={() => navigate('/company/forms?tab=my-forms')}>
              Make a form
            </S.HeadButton>
          ) : (
            finished.length > 0 && (
              <S.HeadButton $strong={summary.complete} disabled={downloading} onClick={() => void downloadAll()}>
                <FileDownloadOutlinedIcon />
                {downloading ? 'Downloading…' : finished.length === 1 ? 'Download it' : `Download all ${finished.length}`}
              </S.HeadButton>
            )
          )}
        </S.Head>

        <S.Stamps>
          {forms.map((form) => {
            const { bad, circle, about, expands } = stampOf(form);
            const key = `form-${form.id}`;
            return (
              <li key={key}>
                <S.Stamp
                  $open={openKey === key}
                  $complete={summary.complete}
                  $bad={bad}
                  aria-expanded={expands ? openKey === key : undefined}
                  onClick={() => (expands ? toggleOpen({ form: form.id! }, key) : seeForm(form))}
                >
                  {circle}
                  <b>{titleOf(form)}</b>
                  <small>{about}</small>
                </S.Stamp>
              </li>
            );
          })}
          {missing.map((template) => {
            const key = `send-${template.id}`;
            return (
              <li key={key}>
                <S.Stamp $open={openKey === key} $complete={false} $bad={false} aria-expanded={openKey === key} onClick={() => askWho(template)}>
                  <S.Missing className="circle">
                    <AddRoundedIcon />
                  </S.Missing>
                  <b>{template.name}</b>
                  <small>Send</small>
                </S.Stamp>
              </li>
            );
          })}
          {offered.length > 0 && (
            <li>
              <S.Stamp
                $open={sending !== undefined && !missing.includes(sending)}
                $complete={summary.complete}
                $bad={false}
                aria-haspopup="menu"
                onClick={(e) => setList({ name: 'form', anchor: e.currentTarget })}
              >
                <S.Missing className="circle" sx={{ borderColor: 'currentColor', opacity: 0.75 }}>
                  <AddRoundedIcon />
                </S.Missing>
                <b>{forms.length + missing.length > 0 ? 'Another form' : 'Send a form'}</b>
                <small>Pick any form</small>
              </S.Stamp>
            </li>
          )}
        </S.Stamps>

        {openForm && lightOf(openForm, checkedHere) === 'look' && (
          <S.Below ref={belowRef} className="problem">
            <ProblemCard form={openForm} worker={workerOf(openForm)} checking={checking === openForm.id} onCheck={() => void check(openForm)} />
          </S.Below>
        )}
        {openForm && !isFinished(openForm) && (
          <S.Below ref={belowRef}>
            <h3>{(openForm.status ?? '').toUpperCase() === 'SENT' ? `${firstName(openForm.workerName, 'Someone')} has not started yet.` : `${titleOf(openForm)} is not sent yet.`}</h3>
            <div className="row">
              {(openForm.status ?? '').toUpperCase() === 'SENT' ? (
                <Strong disabled={busy || reminded.has(openForm.id!)} onClick={() => void remind(openForm)}>
                  {reminded.has(openForm.id!) ? 'Reminded' : `Remind ${firstName(openForm.workerName, 'Someone')}`}
                </Strong>
              ) : (
                <Strong disabled={busy} onClick={() => void sendSaved(openForm)}>
                  {openForm.workerId ? `Send to ${firstName(openForm.workerName, 'Someone')}` : 'Finish it'}
                </Strong>
              )}
              <S.Person className="words" sx={{ '&&': { minHeight: 48, borderRadius: '15px', fontSize: 16 } }} onClick={() => seeForm(openForm)}>
                Open the form
              </S.Person>
            </div>
          </S.Below>
        )}
        {sending && (
          <S.Below ref={belowRef}>
            <h3>Who fills in {sending.name}?</h3>
            <div className="row">
              {team.slice(0, PEOPLE_SHOWN).map((worker) => (
                <S.Person key={worker.id} disabled={busy} aria-label={`Send to ${worker.name}`} onClick={() => send(worker.id!)}>
                  <FormFace worker={worker} id={worker.id} size={44} />
                  {firstName(worker.name, 'Someone')}
                </S.Person>
              ))}
              {team.length > PEOPLE_SHOWN && (
                <S.Person className="words" disabled={busy} aria-haspopup="menu" onClick={(e) => setList({ name: 'person', anchor: e.currentTarget })}>
                  More people
                </S.Person>
              )}
              {team.length === 0 && (
                <S.Person className="words" onClick={() => navigate('/company/workers')}>
                  Add a worker first
                </S.Person>
              )}
            </div>
          </S.Below>
        )}
      </S.Card>

      {offered.length > 0 && (
        <S.Note>
          {needed.size > 0 ? `Every job needs ${needed.size === 1 ? '1 form' : `${needed.size} forms`}. ` : 'Want to see which forms a job is missing? '}
          <S.HeadButton sx={{ ml: 1, minHeight: 44 }} onClick={() => setChoosing(true)}>
            {needed.size > 0 ? 'Change' : 'Choose what every job needs'}
          </S.HeadButton>
        </S.Note>
      )}

      <PickList
        anchor={list?.name === 'form' ? list.anchor : null}
        options={offered.map((t) => ({ value: t.id!, label: t.name || 'Form' }))}
        searchLabel="Search forms"
        onClose={() => setList(null)}
        onPick={(id) => {
          setList(null);
          setOpen({ send: id });
        }}
      />
      <PickList
        anchor={list?.name === 'person' ? list.anchor : null}
        options={team.map((w) => ({ value: w.id!, label: w.name || 'Worker' }))}
        searchLabel="Search people"
        onClose={() => setList(null)}
        onPick={(id) => {
          setList(null);
          send(id);
        }}
      />
      <NeededForms open={choosing} templates={offered} needed={needed} onToggle={toggle} onClose={() => setChoosing(false)} />
    </div>
  );
};
