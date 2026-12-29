import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCanMutate } from '../../../../hooks/useCanMutate';
import { formService } from '../../../../services/api';
import type { FormSubmissionResponse, FormTemplateRequest, JobResponse, WorkerResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { answersFromJob } from './autofill';
import { officeQuestionsLeft, titleOf } from './lights';

const formPage = (id?: number) => `/company/forms/submissions/${id}`;
const questionsFirst = (count: number) => `Answer your ${count === 1 ? 'question' : `${count} questions`} first, then send it.`;

/** Sends new forms, finishes unsent ones and sends reminders. One at a time, so a double tap can't send twice. */
export const useSendForm = (onSent?: (id: number) => void) => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [reminded, setReminded] = useState<ReadonlySet<number>>(new Set());

  const once = useCallback(
    async (work: () => Promise<void>) => {
      if (busyRef.current) return;
      if (!canMutate) {
        showError(reason ?? 'Your subscription is inactive.');
        return;
      }
      busyRef.current = true;
      setBusy(true);
      try {
        await work();
      } finally {
        await client.invalidateQueries({ queryKey: queries.formSubmissions().queryKey });
        busyRef.current = false;
        setBusy(false);
      }
    },
    [canMutate, client, reason, showError]
  );

  /** Fills in the customer's details from the job. The form can still be sent without them. */
  const fillFromJob = async (draft: FormSubmissionResponse, job?: JobResponse) => {
    if (!job || answersFromJob(draft, { ...job, customerName: job.customerName ?? '-' }, { name: '-', telephone: '-', email: '-' }).length === 0) return draft;
    try {
      const customers = job.customerId ? await client.fetchQuery(queries.customers()) : [];
      const answers = answersFromJob(draft, job, customers.find((c) => c.id === job.customerId));
      return answers.length ? (await formService.updateValues(draft.id!, answers)).data : draft;
    } catch {
      return draft;
    }
  };

  const sendNew = (template: FormTemplateRequest, worker: WorkerResponse, job?: JobResponse) =>
    once(async () => {
      let draft: FormSubmissionResponse;
      try {
        draft = (await formService.createDraft({ templateId: template.id, title: template.name, workerId: worker.id, jobRef: job?.jobRef })).data;
      } catch (error) {
        showError(extractErrorMessage(error, "Couldn't send the form. Please try again."));
        return;
      }
      draft = await fillFromJob(draft, job);
      const questions = officeQuestionsLeft(draft);
      if (questions > 0) {
        showSuccess(questionsFirst(questions));
        navigate(formPage(draft.id));
        return;
      }
      try {
        await formService.sendToWorker(draft.id!, worker.id!);
        showSuccess(`${template.name} sent to ${worker.name}`);
      } catch (error) {
        showError(`Saved, but not sent yet. ${extractErrorMessage(error, 'Please try again.')}`);
      }
      onSent?.(draft.id!);
    });

  const sendSaved = (form: FormSubmissionResponse) => {
    const questions = officeQuestionsLeft(form);
    if (questions > 0 || !form.workerId) {
      if (questions > 0) showSuccess(questionsFirst(questions));
      navigate(formPage(form.id));
      return;
    }
    return once(async () => {
      try {
        await formService.sendToWorker(form.id!, form.workerId!);
        showSuccess(`${titleOf(form)} sent to ${form.workerName}`);
      } catch (error) {
        showError(extractErrorMessage(error, "Couldn't send the form. Please try again."));
      }
    });
  };

  /** Gives an unsent form, or one nobody has started, to a worker. Answers true when it went. */
  const giveTo = async (form: FormSubmissionResponse, worker: WorkerResponse) => {
    let sent = false;
    await once(async () => {
      try {
        await formService.sendToWorker(form.id!, worker.id!);
        sent = true;
        showSuccess(`${titleOf(form)} sent to ${worker.name}`);
      } catch (error) {
        showError(extractErrorMessage(error, "Couldn't send the form. Please try again."));
      }
    });
    return sent;
  };

  /** Sending a form nobody has started to the same worker again notifies them again. */
  const remind = (form: FormSubmissionResponse) =>
    once(async () => {
      try {
        await formService.sendToWorker(form.id!, form.workerId!);
        setReminded((before) => new Set(before).add(form.id!));
        showSuccess(`${form.workerName} was reminded`);
      } catch (error) {
        showError(extractErrorMessage(error, "Couldn't send the reminder. Please try again."));
      }
    });

  return { busy, reminded, sendNew, sendSaved, giveTo, remind };
};
