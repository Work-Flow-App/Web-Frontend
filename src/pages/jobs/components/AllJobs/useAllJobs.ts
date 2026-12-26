import { useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import type { JobFilters } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { boxesFrom } from '../../../templates/components/JobForm/boxes';
import { NEEDS, NEWEST_FIRST, inTab, isToday, jobsOfWorker, nextSort, paramsFrom, rowOf, searchJobs, sortRows, viewFrom, worthOf, type JobTab, type Need, type Row, type Sort, type SortKey, type View } from './jobRows';
import { isWorth, wasAdded, type Added, type Worth } from './priceAndDate';
import { useStepsOf } from './useJobSteps';

const AT_FIRST = 50;
const NO_JOBS: never[] = [];

/** Which jobs are shown, in what order, and what each one says. */
export const useAllJobs = () => {
  const [params, setParams] = useSearchParams();
  const view = useMemo(() => viewFrom(params), [params]);
  const { tab, search, today, added, worth, filters } = view;
  const [need, setNeed] = useState<Need | null>(null);
  const [sort, setSort] = useState<Sort>(NEWEST_FIRST);
  const [limit, setLimit] = useState(AT_FIRST);
  const [picked, setPicked] = useState<number[]>([]);

  const change = (some: Partial<View>) => {
    setParams(paramsFrom({ ...view, ...some }), { replace: true });
    setPicked([]);
    setLimit(AT_FIRST);
  };

  const shared = { placeholderData: keepPreviousData };
  const all = useQuery({ ...queries.jobList(tab, filters), ...shared });
  const searching = tab !== 'archived' && search !== '';
  const searched = useQuery({ ...queries.jobList(tab, { ...filters, search }), ...shared, enabled: searching });
  const { data: workers = NO_JOBS } = useQuery(queries.workers());
  const { data: customers = NO_JOBS } = useQuery(queries.customers());
  const { data: clients = NO_JOBS } = useQuery(queries.clients());
  const { data: templates = NO_JOBS } = useQuery(queries.jobTemplates());
  const { data: workflows = NO_JOBS } = useQuery(queries.workflows());

  const templateId = templates.find((one) => one.name === filters.templateName)?.id;
  const { data: fields = NO_JOBS } = useQuery({ ...queries.jobTemplateFields(templateId ?? 0), enabled: templateId != null });
  const boxes = useMemo(() => (templateId == null ? [] : boxesFrom(fields)), [templateId, fields]);

  /** Before the price and the date, so the filter can say how many each choice would give */
  const found = useMemo(() => {
    const every = all.data ?? NO_JOBS;
    let some = every;
    if (search && tab === 'archived') some = searchJobs(every, search);
    else if (searching) {
      const theirs = searched.data ?? NO_JOBS;
      const ids = new Set(theirs.map((job) => job.id));
      some = [...theirs, ...jobsOfWorker(every, workers, search).filter((job) => !ids.has(job.id))];
    }
    return some.filter((job) => inTab(job, tab));
  }, [all.data, searched.data, searching, search, tab, workers]);
  const jobs = useMemo(() => {
    const now = Date.now();
    return found.filter((job) => (!today || isToday(job, now)) && (!added || wasAdded(job, added)) && (!worth || isWorth(job, worth)));
  }, [found, today, added, worth]);

  // The counts need the steps of every active job, and choosing a price or a date must not load them again. Elsewhere only what's on screen matters.
  const needsAll = tab === 'active';
  const withSteps = useMemo(() => (needsAll ? found : jobs.slice(0, limit)), [found, jobs, needsAll, limit]);
  const stepsOf = useStepsOf(withSteps, all.dataUpdatedAt);

  // "2 hours late" has to grow while the page stays open
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Kept until something in them changes: typing in the search box must not work out thousands of rows
  const everyRow = useMemo(() => jobs.map((job): Row => rowOf(tab === 'archived' ? { ...job, archived: true } : job, stepsOf(job), now)), [jobs, tab, stepsOf, now]);
  const counts = useMemo(() => NEEDS.map(({ key, name }) => ({ key, name, count: everyRow.filter((row) => row.needs.includes(key)).length })), [everyRow]);
  const rows = useMemo(() => sortRows(need && tab === 'active' ? everyRow.filter((row) => row.needs.includes(need)) : everyRow, sort), [everyRow, need, tab, sort]);

  return {
    view, need, sort, picked, found, workers, customers, clients, templates, workflows, boxes, counts,
    total: everyRow.length,
    rows: rows.slice(0, limit),
    matching: rows,
    counting: needsAll && everyRow.some((row) => row.step.loading),
    loading: all.isLoading || (searching && searched.isLoading),
    failed: all.isError || (searching && searched.isError),
    busy: all.isPlaceholderData || (searching && searched.isPlaceholderData),
    worth: worthOf(rows),
    hidden: Math.max(0, rows.length - limit),
    retry: () => {
      void all.refetch();
      if (searching) void searched.refetch();
    },
    more: () => setLimit((now) => now + AT_FIRST),
    setTab: (next: JobTab) => {
      setNeed(null);
      change({ tab: next, today: false, filters: next === 'archived' ? {} : { ...filters, status: undefined } });
    },
    setSearch: (next: string) => change({ search: next }),
    setFilters: (next: JobFilters) => change({ filters: next }),
    setToday: (next: boolean) => change({ today: next }),
    setAdded: (next?: Added) => change({ added: next, today: false }),
    setWorth: (next?: Worth) => change({ worth: next }),
    clear: () => {
      setNeed(null);
      change({ search: '', today: false, added: undefined, worth: undefined, filters: {} });
    },
    /** What was searched for stays */
    clearFilter: () => change({ today: false, added: undefined, worth: undefined, filters: {} }),
    setNeed: (next: Need | null) => {
      setNeed(next);
      setPicked([]);
      setLimit(AT_FIRST);
    },
    sortBy: (key: SortKey) => setSort((now) => nextSort(now, key)),
    pick: (id: number) => setPicked((now) => (now.includes(id) ? now.filter((one) => one !== id) : [...now, id])),
    setPicked,
  };
};
export type AllJobsState = ReturnType<typeof useAllJobs>;
