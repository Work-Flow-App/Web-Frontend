import { useRef, useState } from 'react';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { jobService, jobTemplateService } from '../../../../services/api';
import type { JobTemplateResponse } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { freeName } from '../../../assets/components/Equipment/holdings';
import { nextPlace, placesToSave, someUnplaced, toRequest, toUpdate, type Box, type NewBox } from './boxes';

const TRY_AGAIN = "That didn't save. Try again.";

/** Everything that can be done with a job form (the API calls it a job template). Each write refreshes the cached lists by itself. */
export const useJobForm = () => {
  const { showSuccess, showError } = useSnackbar();
  const [busy, setBusy] = useState(false);
  // State is a render behind, so a double click would get past it
  const running = useRef(false);

  const run = async <T,>(work: () => Promise<T>, done = '', failed = TRY_AGAIN) => {
    if (running.current) return undefined;
    running.current = true;
    setBusy(true);
    try {
      const result = await work();
      if (done) showSuccess(done);
      return result;
    } catch (error) {
      showError(extractErrorMessage(error, failed));
      return undefined;
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  const savePlaces = (formId: number, boxes: Box[]) => Promise.all(placesToSave(boxes).map(({ box, place }) => jobTemplateService.updateField(box.id, toUpdate(formId, box, box, place))));

  /** Puts boxes after the ones that are there */
  const add = (formId: number, there: Box[], boxes: NewBox[]) =>
    run(async () => {
      const unplaced = someUnplaced(there);
      if (unplaced) await savePlaces(formId, there);
      const start = unplaced ? there.length : nextPlace(there);
      await Promise.all(boxes.map((box, index) => jobTemplateService.createField(toRequest(formId, box, start + index))));
      return true;
    });

  const change = (formId: number, was: Box, now: NewBox, place: number) =>
    run(async () => {
      await jobTemplateService.updateField(was.id, toUpdate(formId, was, now, was.field.orderIndex ?? place));
      return true;
    }, 'Saved');

  const reorder = (formId: number, boxes: Box[]) =>
    run(async () => {
      await savePlaces(formId, boxes);
      return true;
    });

  const takeOff = ({ id, label }: Box) =>
    run(async () => {
      await jobTemplateService.deleteField(id);
      return true;
    }, `${label} is taken off`);

  /** A new form with these boxes. Its id. */
  const make = (name: string, taken: string[], boxes: NewBox[], forNewJobs: boolean, note?: string) => {
    const newName = freeName(name, taken);
    return run(async () => {
      const id = (await jobTemplateService.createTemplate({ name: newName, description: note, isDefault: false })).data.id!;
      try {
        await Promise.all(boxes.map((box, place) => jobTemplateService.createField(toRequest(id, box, place))));
        if (forNewJobs) await jobTemplateService.updateTemplate(id, { name: newName, description: note, isDefault: true });
      } catch (error) {
        // Half a form helps nobody
        await jobTemplateService.deleteTemplate(id).catch(() => undefined);
        throw error;
      }
      return id;
    }, `${newName} is ready`);
  };

  const rename = ({ id, description, default: isDefault }: JobTemplateResponse, name: string) =>
    run(async () => {
      await jobTemplateService.updateTemplate(id!, { name, description, isDefault });
      return true;
    }, 'Saved');

  const useForNewJobs = ({ id, name, description }: JobTemplateResponse) =>
    run(async () => {
      await jobTemplateService.updateTemplate(id!, { name: name ?? '', description, isDefault: true });
      return true;
    }, `New jobs start with ${name}`);

  const remove = ({ id, name }: JobTemplateResponse) =>
    run(
      async () => {
        const jobs = (await jobService.getJobsByTemplate(id!)).data ?? [];
        if (jobs.length > 0) {
          showError(`${jobs.length === 1 ? 'One job still uses' : `${jobs.length} jobs still use`} this form, so it can’t be deleted.`);
          return false;
        }
        await jobTemplateService.deleteTemplate(id!);
        showSuccess(`${name} is deleted`);
        return true;
      },
      '',
      'It wasn’t deleted. Older jobs may still use it.'
    );

  return { busy, add, change, reorder, takeOff, make, rename, useForNewJobs, remove };
};
