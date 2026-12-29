import React, { useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IconButton, Menu, MenuItem } from '@mui/material';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { formService, jobService } from '../../../../services/api';
import type { FormSubmissionResponse, WorkerResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { buildFieldDefaultValues, getMissingRequiredFieldLabels } from '../../utils/formFieldRender';
import { changedAnswers, untouchedTicks } from '../../utils/changedAnswers';
import { useFileViewer } from '../../../../components/UI/FileViewer';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { PickList } from '../../../../components/UI/PickList/PickList';
import { useCheckForm } from '../TrafficLight/useCheckForm';
import { useSendForm } from '../TrafficLight/useSendForm';
import { checkedByField, isFinished, lightOf, officeCanAnswer, problemsOf, sentenceOf, stepsOf, titleOf } from '../TrafficLight/lights';
import { Plain, Strong } from '../TrafficLight/TrafficLight.styles';
import { FormFiles } from './FormFiles';
import { SheetQuestion } from './SheetQuestion';
import { FILES_FROM, filesOf, filesTitle } from './files';
import * as S from './FormSheet.styles';
import { firstName } from '../../../../utils/words';

const FORMS = '/company/forms';

/** One form, opened: what happened, how far it is, and the answers on paper. */
export const FormSheet: React.FC<{ form: FormSubmissionResponse }> = ({ form }) => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { data: workers = [] } = useQuery(queries.workers());
  const { checkedHere, checking, check } = useCheckForm();
  const { busy, reminded, giveTo, remind } = useSendForm();
  const [working, setWorking] = useState<'save' | 'pdf' | 'job' | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [people, setPeople] = useState<HTMLElement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const values = useMemo(() => form.values ?? [], [form.values]);
  const editable = useMemo(() => new Set(values.filter((v) => officeCanAnswer(form, v)).map((v) => v.fieldId!)), [form, values]);
  const saved = useMemo(() => buildFieldDefaultValues(values), [values]);
  // New answers from a phone come in without losing what is being typed here
  const methods = useForm({ values: saved, resetOptions: { keepDirtyValues: true } });
  const typed = useWatch({ control: methods.control });
  const changed = useMemo(() => changedAnswers(values, typed, editable), [values, typed, editable]);

  const worker = workers.find((w) => w.id === form.workerId);
  const who = firstName(form.workerName, 'Someone');
  const phone = worker?.mobile || worker?.telephone;
  const status = (form.status ?? '').toUpperCase();
  const isDraft = !isFinished(form) && status !== 'SENT' && status !== 'IN_PROGRESS';
  const needsLook = lightOf(form, checkedHere) === 'look';
  const wasNo = problemsOf(form).length > 0;
  const { names, reached } = stepsOf(form, checkedHere);
  const files = useMemo(() => filesOf(form), [form]);
  const { openFile, viewer } = useFileViewer(files);
  const refresh = () => client.invalidateQueries({ queryKey: queries.formSubmissions().queryKey });

  /** Saves what changed. Answers whether it is safe to carry on. */
  const save = async (extra = false) => {
    const data = methods.getValues();
    const answers = changedAnswers(values, data, editable);
    if (extra) answers.push(...untouchedTicks(values, answers, editable));
    if (answers.length === 0) return true;
    setWorking('save');
    try {
      await formService.updateValues(form.id!, answers);
      methods.reset(data);
      await refresh();
      return true;
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't save your answers. Please try again."));
      return false;
    } finally {
      setWorking(null);
    }
  };

  const saveOnly = async () => {
    if (await save()) showSuccess('Saved');
  };

  const send = async (to?: WorkerResponse) => {
    if (!to) return;
    const office = new Set(values.filter((v) => v.roleTarget === 'COMPANY' && v.fieldId !== undefined).map((v) => v.fieldId!));
    const missing = getMissingRequiredFieldLabels(values, methods.getValues(), office);
    if (missing.length > 0) {
      showError(`Please answer first: ${missing.join(', ')}`);
      return;
    }
    if (await save(true)) await giveTo(form, to);
  };

  const upload = async (fieldId: number, file: File) => {
    setUploading(fieldId);
    try {
      await formService.uploadFile(form.id!, fieldId, file);
      await refresh();
      showSuccess('File added');
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't add the file. Please try again."));
    } finally {
      setUploading(null);
    }
  };

  const download = async () => {
    setWorking('pdf');
    try {
      await formService.downloadPdf(form.id!, `${titleOf(form)}${form.jobRef ? ` Job ${form.jobRef}` : ''}.pdf`);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't make the PDF. Please try again."));
    } finally {
      setWorking(null);
    }
  };

  // Forms only carry the job's number, but its page is opened by id
  const openJob = async () => {
    setWorking('job');
    try {
      const jobs = await jobService.getEveryJob({ search: String(form.jobRef) });
      const job = jobs.find((j) => j.jobRef === form.jobRef);
      if (job?.id !== undefined) navigate(`/company/jobs/${job.id}/details`);
      else showError(`Job ${form.jobRef} could not be found. It may have been archived or deleted.`);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't open the job. Please try again."));
    } finally {
      setWorking(null);
    }
  };

  const withWorker = status === 'SENT' || status === 'IN_PROGRESS';
  const remove = async () => {
    try {
      await formService.deleteSubmission(form.id!);
      showSuccess('Form deleted');
      navigate(FORMS);
      void refresh();
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't delete the form. Please try again."));
      setDeleting(false);
    }
  };

  const canChangeWorker = isDraft || status === 'SENT';
  const pickPerson = (e: React.MouseEvent<HTMLElement>) => setPeople(e.currentTarget);

  return (
    <S.Page>
      <S.Bar>
        <S.Back onClick={() => navigate(FORMS)}>
          <ArrowBackIosNewRoundedIcon fontSize="small" />
          Forms
        </S.Back>
        <span className="space" />
        <Plain disabled={working === 'pdf'} onClick={() => void download()}>
          <FileDownloadOutlinedIcon />
          PDF
        </Plain>
        <IconButton aria-label="More" aria-haspopup="menu" onClick={(e) => setMenu(e.currentTarget)} sx={{ width: 46, height: 46, color: 'text.primary' }}>
          <MoreHorizRoundedIcon />
        </IconButton>
        <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)} slotProps={{ paper: { sx: { borderRadius: '16px', mt: 0.5, minWidth: 220 } } }}>
          {status === 'SENT' && (
            <MenuItem
              onClick={() => {
                setPeople(menu);
                setMenu(null);
              }}
              sx={{ minHeight: 50, fontSize: 16, fontWeight: 600 }}
            >
              Give it to someone else
            </MenuItem>
          )}
          <MenuItem onClick={() => {
              setMenu(null);
              setDeleting(true);
            }} sx={{ minHeight: 50, fontSize: 16, fontWeight: 600, color: 'error.main' }}>
            Delete this form
          </MenuItem>
        </Menu>
      </S.Bar>

      <S.Top>
        <FormFace worker={worker} id={form.workerId} name={form.workerName} size={64} />
        <div>
          <h1>{sentenceOf(form, checkedHere)}</h1>
          <p>
            {titleOf(form)}
            {form.jobRef !== undefined && form.jobRef !== null && (
              <>
                {', '}
                <S.JobLink disabled={working === 'job'} onClick={() => void openJob()}>
                  Job {form.jobRef}
                </S.JobLink>
              </>
            )}
          </p>
        </div>
      </S.Top>

      <S.Steps aria-label="How far it is">
        {names.map((name, index) => {
          const now = index === reached - 1;
          const look = index >= reached ? 'ahead' : needsLook && now ? 'problem' : 'done';
          return (
            <S.Step key={name} $look={look} $now={now} aria-current={now ? 'step' : undefined}>
              {name}
            </S.Step>
          );
        })}
      </S.Steps>

      {files.length >= FILES_FROM && <FormFiles files={files} title={filesTitle(form, files)} onOpen={openFile} />}

      <FormProvider {...methods}>
        <S.Paper aria-label="Answers">
          {values.length === 0 && <S.Note>This form has no questions yet. Add some in My forms.</S.Note>}
          {values.map((value, index) => (
            <SheetQuestion
              key={value.fieldId ?? index}
              value={value}
              editable={value.fieldId !== undefined && editable.has(value.fieldId)}
              finished={isFinished(form)}
              uploading={uploading === value.fieldId}
              onUpload={(file) => void upload(value.fieldId!, file)}
              onOpen={() => openFile(files.findIndex((file) => file.fieldId === value.fieldId))}
            />
          ))}
          {wasNo && !needsLook && isFinished(form) && <S.Stamp>Checked</S.Stamp>}
        </S.Paper>
      </FormProvider>

      <S.Actions>
        {isDraft &&
          (worker ? (
            <>
              <Strong disabled={busy || working === 'save'} onClick={() => void send(worker)}>
                Send to {who}
              </Strong>
              <Plain disabled={busy || working === 'save'} onClick={pickPerson}>
                Someone else
              </Plain>
            </>
          ) : (
            <Strong disabled={busy || working === 'save'} onClick={pickPerson}>
              Choose who gets it
            </Strong>
          ))}
        {needsLook && (
          <Strong disabled={checking !== null} onClick={() => void check(form)}>
            <CheckRoundedIcon />I have checked this
          </Strong>
        )}
        {needsLook && phone && (
          <Plain href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
            <CallRoundedIcon />
            Call {who}
          </Plain>
        )}
        {status === 'SENT' &&
          form.workerId &&
          (reminded.has(form.id!) ? (
            <Plain disabled>{who} was reminded</Plain>
          ) : (
            <Strong disabled={busy} onClick={() => void remind(form)}>
              Remind {who}
            </Strong>
          ))}
        {changed.length > 0 && (
          <Plain disabled={working === 'save'} onClick={() => void saveOnly()}>
            Save my answers
          </Plain>
        )}
      </S.Actions>
      {status === 'IN_PROGRESS' && changed.length === 0 && <S.Note>Nothing to do yet. You get a notification when it comes back.</S.Note>}
      {needsLook && !checkedByField(form) && <S.Note>Only this computer will remember that you checked it. Add a “Checked by” question for the office to save it for everyone.</S.Note>}

      {canChangeWorker && (
        <PickList
          anchor={people}
          options={workers.filter((w) => !w.archived).map((w) => ({ value: w.id!, label: w.name || 'Worker' }))}
          value={form.workerId}
          searchLabel="Search people"
          onClose={() => setPeople(null)}
          onPick={(id) => {
            setPeople(null);
            void send(workers.find((w) => w.id === id));
          }}
        />
      )}

      <AskDialog
        open={deleting}
        title="Delete this form?"
        text={`${withWorker ? `${who} will no longer have it, and is told it was cancelled.` : 'Its answers, photos and files are deleted too.'} You can't undo this.`}
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setDeleting(false) },
          { label: 'Delete', look: 'danger', onPick: remove },
        ]}
        onClose={() => setDeleting(false)}
      />
      {viewer}
    </S.Page>
  );
};
