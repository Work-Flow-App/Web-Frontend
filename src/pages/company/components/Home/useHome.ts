import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queries } from '../../../../services/queries';
import { addedByDay, missingDetails, stagesOf, teamToday, thingsToDo } from './homeRules';

/** The most the server sends at once. Everything about customers and work is counted from these. */
export const NEWEST = 100;

/**
 * Everything the first screen shows. Each list is asked for once and shared, and anything heavier
 * waits until its own box is opened.
 */
export function useHome(now: Date) {
  const profile = useQuery(queries.companyProfile());
  const stats = useQuery(queries.jobStats());
  const money = useQuery(queries.financialSummary());
  const jobsQuery = useQuery(queries.newestJobs(NEWEST));
  const placesQuery = useQuery(queries.jobLocations());
  const events = useQuery(queries.workflowEvents());
  const workersQuery = useQuery(queries.workers());
  const leaveQuery = useQuery(queries.leaveRequests());
  const certificatesQuery = useQuery(queries.expiringCertificates());
  const tools = useQuery(queries.assetStatistics());

  const asked = [profile, stats, money, jobsQuery, placesQuery, events, workersQuery, leaveQuery, certificatesQuery, tools];
  const { data: jobs } = jobsQuery;
  const { data: places } = placesQuery;
  const { data: workers } = workersQuery;
  const { data: leave } = leaveQuery;
  const { data: certificates } = certificatesQuery;

  const stages = useMemo(() => stagesOf(events.data), [events.data]);
  const team = useMemo(
    () => (workers && jobs ? teamToday(workers, jobs, stages, places ?? [], now) : undefined),
    [workers, jobs, stages, places, now]
  );
  const missing = useMemo(() => missingDetails(jobs ?? []), [jobs]);
  const weeks = useMemo(() => addedByDay(jobs ?? [], now), [jobs, now]);
  const todo = useMemo(() => thingsToDo(stages, jobs ?? [], leave ?? [], certificates ?? []), [stages, jobs, leave, certificates]);

  return {
    profile: profile.data,
    profileLoading: profile.isLoading,
    stats: stats.data,
    money: money.data,
    jobs,
    places,
    events: events.data,
    stages,
    team,
    leave,
    certificates,
    tools: tools.data,
    missing,
    weeks,
    todo,
    todoReady: !jobsQuery.isLoading && !events.isLoading && !leaveQuery.isLoading && !certificatesQuery.isLoading,
    failed: asked.filter((query) => query.isError && query.data === undefined),
  };
}
export type HomeData = ReturnType<typeof useHome>;
