import { useDeferredValue, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queries } from '../../../../services/queries';
import type { Tool } from './holdings';

const JOBS_LOADED = 100;
/** The API tells who has a tool one tool at a time, so a big yard is checked in parts: about a screen full */
const CHECKED = 40;

/** All equipment with who has it. Tools show at once; who has them follows a moment later. */
export const useTools = (text = '') => {
  const [most, setMost] = useState(CHECKED);
  const typed = useDeferredValue(text.trim().toLowerCase());
  const assets = useQuery(queries.activeAssets());
  const { data: workers = [] } = useQuery(queries.workers());
  const newest = useQuery(queries.newestJobs(JOBS_LOADED));

  const allOut = useMemo(() => (assets.data ?? []).filter((asset) => !asset.available), [assets.data]);
  const outIds = useMemo(() => {
    const all = allOut.map((asset) => asset.id!).sort((a, b) => a - b);
    if (all.length <= most) return all;
    // The tools someone is looking for go first
    const wanted = new Set(allOut.filter((asset) => typed && [asset.name, asset.assetTag, asset.serialNumber, asset.groupName].join(' ').toLowerCase().includes(typed)).map((asset) => asset.id!));
    return [...all.filter((id) => wanted.has(id)), ...all.filter((id) => !wanted.has(id))].slice(0, most).sort((a, b) => a - b);
  }, [allOut, most, typed]);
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
    const checked = new Set(outIds);
    const tools = (assets.data ?? [])
      .filter((asset) => asset.available || checked.has(asset.id!))
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', undefined, { numeric: true }))
      .map((asset): Tool => ({ asset, assignment: asset.available ? undefined : byAsset.get(asset.id) }));
    return { here: tools.filter((tool) => tool.asset.available), out: tools.filter((tool) => !tool.asset.available) };
  }, [assets.data, holders.data, outIds]);

  return { assets, holders, here, out, jobs, workers, findingHolders: outIds.length > 0 && holders.isPending, outCount: allOut.length, unchecked: allOut.length - outIds.length, checkMore: () => setMost((now) => now + CHECKED) };
};
