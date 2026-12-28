import React, { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LoadFailed } from '../../../../components/UI/LoadFailed';
import { queries } from '../../../../services/queries';
import { useJsApiLoader } from '@react-google-maps/api';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import { prepareWorkerJobMarkers, prepareJobLocationMarkers } from '../../../../utils/mapDataHelpers';
import { Alert, CircularProgress } from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import HandymanOutlinedIcon from '@mui/icons-material/HandymanOutlined';
import { DispatchRadar } from './DispatchRadar';
import { EquipmentMap } from './EquipmentMap';
import { JobsMap } from './JobsMap';
import * as S from './MapsList.styles';

type PageMode = 'jobs' | 'dispatch' | 'equipment';

const PAGE_MODES: { value: PageMode; label: string; icon: typeof WorkOutlineIcon }[] = [
  { value: 'jobs', label: 'Jobs', icon: WorkOutlineIcon },
  { value: 'dispatch', label: 'Dispatch', icon: TrackChangesIcon },
  { value: 'equipment', label: 'Equipment', icon: HandymanOutlinedIcon },
];

export const MapsList: React.FC = () => {
  const { isLoaded: mapsApiLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });

  const queryClient = useQueryClient();
  const [jobMarkers, setJobMarkers] = useState<PlaceDetails[]>([]);
  const [workerMarkers, setWorkerMarkers] = useState<PlaceDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageMode, setPageMode] = useState<PageMode>('jobs');
  const [dispatchJobId, setDispatchJobId] = useState<number | null>(null);

  // Read as soon as the page opens, without waiting for Google Maps. Shared with the other pages, so going back and forth asks once.
  const jobs = useQuery(queries.jobsNotArchived());
  const workers = useQuery(queries.workers());
  const clients = useQuery(queries.clients());
  const customers = useQuery(queries.customers());
  const all = [jobs, workers, clients, customers];
  const failed = all.some((one) => one.isError && !one.data);
  const rawData = useMemo(
    () => (jobs.data && workers.data && clients.data && customers.data ? { jobs: jobs.data, workers: workers.data, clients: clients.data, customers: customers.data } : null),
    [jobs.data, workers.data, clients.data, customers.data]
  );

  // Prepare the pins once BOTH raw data and Google Maps API are ready.
  // Both jobs and workers now geocode through the same shared Google module
  // (see src/utils/googleGeocoding.ts) — previously workers used a separate,
  // less accurate Nominatim-based path here.
  useEffect(() => {
    if (!rawData || !mapsApiLoaded) return;

    let current = true;
    const buildMarkers = async () => {
      try {
        const { jobs, workers, clients, customers } = rawData;
        // Jobs with a saved place show at once. The others follow when Google has found them.
        setJobMarkers(await prepareJobLocationMarkers(jobs, workers, clients, customers, async () => null));
        if (!current) return;
        setLoading(false);
        const [jobPins, workerPins] = await Promise.all([
          prepareJobLocationMarkers(jobs, workers, clients, customers),
          prepareWorkerJobMarkers(jobs, workers, clients),
        ]);

        if (!current) return;
        setJobMarkers(jobPins);
        setWorkerMarkers(workerPins);
      } catch (err) {
        console.error('Error building markers:', err);
        setError('Failed to prepare map markers. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    void buildMarkers();
    return () => {
      current = false;
    };
  }, [rawData, mapsApiLoaded]);

  // After someone is assigned from Dispatch, every list that shows jobs has to catch up.
  const refreshJobs = () => queryClient.invalidateQueries({ queryKey: ['jobs'] });

  if (failed) {
    return (
      <PageWrapper title="Maps" description="Your jobs, team and equipment" showSearch={false}>
        <LoadFailed what="the map" onRetry={() => all.forEach((one) => one.isError && void one.refetch())} />
      </PageWrapper>
    );
  }

  if (loading) {
    return (
      <PageWrapper title="Maps" description="Your jobs, team and equipment" showSearch={false}>
        <S.Loading>
          <CircularProgress aria-label="Loading the map" />
        </S.Loading>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Maps" description="Your jobs, team and equipment" showSearch={false}>
        <Alert severity="error">{error}</Alert>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Maps" description="Your jobs, team and equipment" showSearch={false}>
      <S.ViewSwitch role="group" aria-label="Maps view">
        {PAGE_MODES.map(({ value, label, icon: Icon }) => (
          <S.ViewButton
            key={value}
            type="button"
            $active={pageMode === value}
            aria-pressed={pageMode === value}
            onClick={() => setPageMode(value)}
          >
            <Icon />
            {label}
          </S.ViewButton>
        ))}
      </S.ViewSwitch>

      {pageMode === 'jobs' && rawData && (
        <JobsMap
          jobs={rawData.jobs}
          workers={rawData.workers}
          jobMarkers={jobMarkers}
          workerMarkers={workerMarkers}
          onFindWorker={(jobId) => {
            setDispatchJobId(jobId);
            setPageMode('dispatch');
          }}
        />
      )}

      {pageMode === 'dispatch' && rawData && (
        <DispatchRadar
          key={dispatchJobId ?? 'all'}
          initialJobId={dispatchJobId}
          jobs={rawData.jobs}
          workers={rawData.workers}
          jobMarkers={jobMarkers}
          workerMarkers={workerMarkers}
          onAssigned={refreshJobs}
        />
      )}

      {pageMode === 'equipment' && <EquipmentMap />}
    </PageWrapper>
  );
};
