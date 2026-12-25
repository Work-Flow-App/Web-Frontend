import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { readTogether, type StepsOf } from './jobRows';

/** One job at a time is fine for a few jobs. More at once than this slows everything else down. */
const AT_ONCE = 6;
const FRESH = 30_000;

/**
 * The steps of these jobs. A long list is read in one request, a short one job by job from the
 * top down. `version` changes when the list was read again, so the steps are checked again too.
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

    const oneByOne = async () => {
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

    const together = async () => {
      const every = await client.fetchQuery({ ...queries.allJobWorkflows(), staleTime: FRESH });
      if (!current) return;
      const byJob = new Map(every.map((workflow) => [workflow.jobId, workflow]));
      setFound(new Map(waiting.splice(0).map((id): [number, StepsOf] => [id, byJob.get(id) ?? 'none'])));
    };

    const start = async () => {
      // The one big request brings finished jobs too, so it only pays off when enough of them are wanted
      const total = readTogether(waiting.length, 0) ? await client.fetchQuery(queries.jobStats()).then((stats) => stats.total ?? 0, () => 0) : 0;
      if (!current) return;
      if (readTogether(waiting.length, total)) await together().catch(() => undefined);
      // What's still waiting: a short list, or the big request failed
      for (let i = 0; i < AT_ONCE; i++) void oneByOne();
    };
    void start();

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [jobs, version, client]);

  return useCallback((job: JobResponse): StepsOf => (job.workflowId == null ? 'none' : (found.get(job.id ?? 0) ?? 'loading')), [found]);
};
