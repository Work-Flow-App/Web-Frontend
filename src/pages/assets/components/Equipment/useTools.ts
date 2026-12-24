import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queries } from '../../../../services/queries';
import type { Tool } from './holdings';

const JOBS_LOADED = 100;

/** All equipment with who has it. Tools show at once; who has them follows a moment later. */
export const useTools = () => {
  const assets = useQuery(queries.activeAssets());
  const { data: workers = [] } = useQuery(queries.workers());
  const newest = useQuery(queries.newestJobs(JOBS_LOADED));

  const outIds = useMemo(() => (assets.data ?? []).filter((asset) => !asset.available).map((asset) => asset.id!).sort((a, b) => a - b), [assets.data]);
  const holders = useQuery({ ...queries.assetHolders(outIds), enabled: outIds.length > 0, placeholderData: keepPreviousData });

  // Tools left behind are often on old jobs, which the list of newest jobs doesn't reach
  const oldJobIds = useMemo(() => {
    if (!newest.data) return [];
    const known = new Set(newest.data.map((job) => job.id));
    const used = new Set((holders.data ?? []).map((assignment) => assignment.jobId).filter((id): id is number => id != null && !known.has(id)));
    return [...used].sort((a, b) => a - b);
  }, [holders.data, newest.data]);
  const oldJobs = useQuery({ ...queries.jobsById(oldJobIds), enabled: oldJobIds.length > 0 });
  const jobs = useMemo(() => [...(newest.data ?? []), ...(oldJobs.data ?? [])], [newest.data, oldJobs.data]);

  const { here, out } = useMemo(() => {
    const byAsset = new Map((holders.data ?? []).map((assignment) => [assignment.assetId, assignment]));
    const tools = [...(assets.data ?? [])]
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', undefined, { numeric: true }))
      .map((asset): Tool => ({ asset, assignment: asset.available ? undefined : byAsset.get(asset.id) }));
    return { here: tools.filter((tool) => tool.asset.available), out: tools.filter((tool) => !tool.asset.available) };
  }, [assets.data, holders.data]);

  return { assets, holders, here, out, jobs, workers, findingHolders: outIds.length > 0 && holders.isPending };
};
