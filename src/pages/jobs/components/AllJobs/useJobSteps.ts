import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import type { StepsOf } from './jobRows';

/** The API gives the steps of one job at a time. More at once than this slows everything else down. */
const AT_ONCE = 6;
const FRESH = 30_000;

/**
 * The steps of these jobs, filled in from the top of the list down.
 * `version` changes when the list was read again, so the steps are checked again too.
 */
export const useStepsOf = (jobs: JobResponse[], version: number) => {
  const client = useQueryClient();
  const [found, setFound] = useState<ReadonlyMap<number, StepsOf>>(new Map());

  useEffect(() => {
    let current = true;
    const waiting = jobs.flatMap((job) => (job.id != null && job.workflowId != null ? [job.id] : []));
    // Gathered up and shown together: a screen update per job would be hundreds of them
    let ready = new Map<number, StepsOf>();
    let timer: number | undefined;
    const show = () => {
      timer = undefined;
      const some = ready;
      ready = new Map();
      setFound((all) => new Map([...all, ...some]));
    };
    const work = async () => {
      while (current && waiting.length) {
        const id = waiting.shift()!;
        const steps = await client.fetchQuery({ ...queries.jobWorkflow(id), staleTime: FRESH }).then(
          (workflow): StepsOf => workflow ?? 'none',
          (): StepsOf => 'failed'
        );
        if (!current) return;
        ready.set(id, steps);
        timer ??= window.setTimeout(show, 120);
      }
    };
    for (let i = 0; i < AT_ONCE; i++) void work();
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [jobs, version, client]);

  return (job: JobResponse): StepsOf => (job.workflowId == null ? 'none' : (found.get(job.id ?? 0) ?? 'loading'));
};
