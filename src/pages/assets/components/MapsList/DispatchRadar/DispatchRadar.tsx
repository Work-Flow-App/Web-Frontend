import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Circle, GoogleMap as GoogleMapComponent, Polyline, useJsApiLoader } from '@react-google-maps/api';
import { Alert, Box, CircularProgress, Typography, useMediaQuery, useTheme } from '@mui/material';
import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';
import { MAP_CONTAINER_STYLE } from '../../../../../components/UI/GoogleMap/GoogleMapConst';
import type { PlaceDetails } from '../../../../../components/UI/GoogleMap/GoogleMap.types';
import type { JobResponse, WorkerResponse } from '../../../../../services/api';
import { jobWorkflowService } from '../../../../../services/api/jobWorkflow';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import {
  RING_MINUTES,
  formatMiles,
  getWaitingJobs,
  offsetLocation,
  rankWorkers,
  ringRadiusMetres,
  type WorkerCandidate,
} from '../../../../../utils/dispatchRadar';
import { getInitials } from '../../../../../utils/getInitials';
import { HtmlMarker } from './HtmlMarker';
import {
  RING_FILL,
  RING_STROKE,
  WORKER_COLORS,
  buildJobElement,
  buildRingLabel,
  buildWaitingJobElement,
  buildWorkerElement,
} from './radarElements';
import * as S from './DispatchRadar.styles';

export interface DispatchRadarProps {
  jobs: JobResponse[];
  workers: WorkerResponse[];
  jobMarkers: PlaceDetails[];
  workerMarkers: PlaceDetails[];
  /** Called after someone is assigned, so the page can reload its jobs. */
  onAssigned: () => void | Promise<void>;
  /** Job to have picked when the view opens, for example from the map. */
  initialJobId?: number | null;
}

const RING_OPACITY = [0.07, 0.11, 0.18];
const DASHED_LINE_ICON = {
  icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 },
  offset: '0',
  repeat: '14px',
};

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

const describeCandidate = (c: WorkerCandidate): string => {
  if (c.distanceMetres == null) return 'No location yet';
  return `${c.busyNow ? 'Busy now' : 'Free now'} · ${formatMiles(c.distanceMetres)} away`;
};

export const DispatchRadar: React.FC<DispatchRadarProps> = ({
  jobs,
  workers,
  jobMarkers,
  workerMarkers,
  onAssigned,
  initialJobId = null,
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const isPhone = useMediaQuery(theme.breakpoints.down('md'));

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });
  // Kept in state, not a ref, so framing the job runs once the map has actually loaded.
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState(0);

  const waiting = useMemo(() => getWaitingJobs(jobs, jobMarkers), [jobs, jobMarkers]);
  const [selectedId, setSelectedId] = useState<number | null>(initialJobId);
  const [chosenWorkerId, setChosenWorkerId] = useState<number | null>(null);
  const [assigning, setAssigning] = useState(false);

  const selected = useMemo(
    () => waiting.find((j) => j.id === selectedId) ?? waiting[0] ?? null,
    [waiting, selectedId]
  );

  const ranked = useMemo(
    () => (selected ? rankWorkers(selected, workers, workerMarkers, jobs) : []),
    [selected, workers, workerMarkers, jobs]
  );

  // The nearest worker is picked first, and again whenever the job changes.
  const selectedJobId = selected?.id ?? null;
  const bestId = ranked[0]?.workerId ?? null;
  useEffect(() => {
    setChosenWorkerId(bestId);
  }, [selectedJobId, bestId]);

  const chosen = ranked.find((c) => c.workerId === chosenWorkerId) ?? null;

  const colorFor = useCallback(
    (workerId: number) => {
      const index = [...workers].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)).findIndex((w) => w.id === workerId);
      return WORKER_COLORS[(index < 0 ? 0 : index) % WORKER_COLORS.length];
    },
    [workers]
  );

  // Re-frame when the window is resized, since the card covers a different part of the map.
  useEffect(() => {
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setViewport(window.innerWidth), 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(timer);
    };
  }, []);

  // Frame the job, its 20 minute ring and the nearest workers, in the part of the map the card leaves free.
  useEffect(() => {
    if (!isLoaded || !map) return;
    const bounds = new google.maps.LatLngBounds();
    if (selected) {
      bounds.extend(selected.location);
      [0, 90, 180, 270].forEach((bearing) =>
        bounds.extend(offsetLocation(selected.location, ringRadiusMetres(isPhone ? 12 : 20), bearing))
      );
      ranked.slice(0, 3).forEach((c) => c.location && bounds.extend(c.location));
    } else if (workerMarkers.length > 0) {
      workerMarkers.forEach((m) => bounds.extend(m.location));
    } else {
      return;
    }
    const card = cardRef.current;
    const cardWidth = card && !isPhone ? card.offsetWidth + 28 : 0;
    map.fitBounds(bounds, {
      top: isPhone ? 64 : 72,
      bottom: isPhone ? 24 : 40,
      left: isPhone ? 24 : cardWidth + 24,
      right: isPhone ? 24 : 40,
    });
  }, [isLoaded, map, selected, ranked, workerMarkers, isPhone, viewport]);

  const handleAssign = async () => {
    if (!selected || !chosen) return;
    setAssigning(true);
    try {
      const workflow = await jobWorkflowService.getJobWorkflowByJobId(selected.id);
      const workflowId = workflow.data?.id;
      if (workflowId == null) throw new Error('no workflow');
      await jobWorkflowService.assignWorkerToAllSteps(workflowId, chosen.workerId);
      showSuccess(`${selected.title} assigned to ${chosen.name}`);
      await onAssigned();
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      showError(
        status === 404 || (err as Error)?.message === 'no workflow'
          ? "This job has no steps yet, so it can't be assigned from here. Open the job to add steps first."
          : "Couldn't assign this job. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  // Markers are rebuilt only when what they show changes.
  const jobElement = useMemo(() => (selected ? buildJobElement(selected.number) : null), [selected]);
  const ringLabels = useMemo(() => RING_MINUTES.map((m) => buildRingLabel(`${m} min`)), []);

  if (loadError) {
    return <Alert severity="error">Google Maps could not load. Check the map key and try again.</Alert>;
  }
  if (!isLoaded) {
    return (
      <S.Root sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </S.Root>
    );
  }

  const mapOptions: google.maps.MapOptions = {
    ...GOOGLE_MAPS_CONFIG.mapOptions,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: false,
    clickableIcons: false,
    zoomControl: !isPhone,
    gestureHandling: 'greedy',
    isFractionalZoomEnabled: true,
  };

  return (
    <S.Root>
      <S.MapArea>
      <GoogleMapComponent
        mapContainerStyle={MAP_CONTAINER_STYLE}
        center={selected?.location ?? GOOGLE_MAPS_CONFIG.defaultCenter}
        zoom={12}
        options={mapOptions}
        onLoad={setMap}
        onUnmount={() => setMap(null)}
      >
        {selected &&
          [...RING_MINUTES].reverse().map((minutes, i) => (
            <Circle
              key={`ring-${selected.id}-${minutes}`}
              center={selected.location}
              radius={ringRadiusMetres(minutes)}
              options={{
                fillColor: RING_FILL,
                fillOpacity: RING_OPACITY[i],
                strokeColor: RING_STROKE,
                strokeOpacity: 0.55,
                strokeWeight: 1.5,
                clickable: false,
              }}
            />
          ))}

        {selected &&
          RING_MINUTES.map((minutes, i) => (
            <HtmlMarker
              key={`ring-label-${selected.id}-${minutes}`}
              position={offsetLocation(selected.location, ringRadiusMetres(minutes), 0)}
              content={ringLabels[i]}
              zIndex={1}
            />
          ))}

        {selected && chosen?.location && (
          <Polyline
            path={[selected.location, chosen.location]}
            options={{
              strokeOpacity: 0,
              icons: [DASHED_LINE_ICON],
              clickable: false,
            }}
          />
        )}

        {waiting
          .filter((j) => j.id !== selected?.id)
          .map((j) => (
            <HtmlMarker
              key={`waiting-${j.id}`}
              position={j.location}
              content={buildWaitingJobElement(j.number)}
              title={`${j.title} (needs a worker)`}
              zIndex={2}
              onClick={() => setSelectedId(j.id)}
            />
          ))}

        {ranked.map((c) =>
          c.location ? (
            <HtmlMarker
              key={`worker-${c.workerId}`}
              position={c.location}
              content={buildWorkerElement({
                initial: getInitials(c.name, '?').slice(0, 1),
                color: colorFor(c.workerId),
                label: c.minutes != null ? `${firstName(c.name)} · ${c.minutes} min` : firstName(c.name),
                highlight: c.workerId === chosenWorkerId,
              })}
              title={`${c.name}: ${describeCandidate(c)}`}
              zIndex={c.workerId === chosenWorkerId ? 5 : 3}
              onClick={() => setChosenWorkerId(c.workerId)}
            />
          ) : null
        )}

        {selected && jobElement && (
          <HtmlMarker position={selected.location} content={jobElement} title={selected.title} zIndex={6} />
        )}
      </GoogleMapComponent>

      {waiting.length > 0 && (
        <S.JobChipBar role="tablist" aria-label="Jobs that need a worker">
          <S.ChipBarLabel>Needs a worker</S.ChipBarLabel>
          {waiting.map((j) => (
            <S.JobChip
              key={j.id}
              role="tab"
              aria-selected={j.id === selected?.id}
              active={j.id === selected?.id}
              onClick={() => setSelectedId(j.id)}
            >
              #{j.number} {j.title}
            </S.JobChip>
          ))}
        </S.JobChipBar>
      )}
      </S.MapArea>

      <S.Card ref={cardRef}>
        {selected ? (
          <>
            <S.Tag>#{selected.number} · needs a worker</S.Tag>
            <S.JobTitle variant="h2">{selected.title}</S.JobTitle>
            <Typography variant="body2" color="text.secondary">
              {[selected.customerName, selected.address].filter(Boolean).join(' · ')}
            </Typography>

            <S.SectionLabel>Closest first</S.SectionLabel>
            {ranked.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                Add a worker to your team to start assigning jobs.
              </Typography>
            )}
            {ranked.map((c, i) => (
              <S.WorkerRow
                key={c.workerId}
                type="button"
                selected={c.workerId === chosenWorkerId}
                onClick={() => setChosenWorkerId(c.workerId)}
                aria-pressed={c.workerId === chosenWorkerId}
              >
                <S.Avatar color={colorFor(c.workerId)}>{getInitials(c.name, '?').slice(0, 1)}</S.Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{c.name}</Typography>
                  <Typography sx={{ fontSize: 12 }} color="text.secondary">
                    {describeCandidate(c)}
                  </Typography>
                </Box>
                {c.minutes != null && (
                  <S.Eta best={i === 0 && !c.busyNow}>
                    {i === 0 && !c.busyNow ? `${c.minutes} min · closest` : `${c.minutes} min`}
                  </S.Eta>
                )}
              </S.WorkerRow>
            ))}

            <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
              <S.AssignButton disabled={!chosen || assigning} onClick={handleAssign}>
                {assigning ? <CircularProgress size={22} color="inherit" /> : chosen ? `Assign to ${firstName(chosen.name)}` : 'Assign'}
              </S.AssignButton>
              <S.AssignButton
                variant="outlined"
                sx={{ flex: 'none', px: 2, backgroundColor: 'transparent', border: `1px solid ${theme.palette.divider}`, color: 'text.primary', '&:hover': { backgroundColor: 'action.hover' } }}
                onClick={() => navigate(`/company/jobs/${selected.id}/details`)}
              >
                Open job
              </S.AssignButton>
            </Box>

            <S.Note>
              Drive times are estimates from straight-line distance. A worker is placed at their current or last job, so
              no phones are tracked.
            </S.Note>
          </>
        ) : (
          <>
            <S.JobTitle variant="h2">Everything has someone</S.JobTitle>
            <Typography variant="body2" color="text.secondary">
              No open jobs are waiting for a worker. New jobs without a worker will show up here, with the nearest people
              ranked for you.
            </Typography>
          </>
        )}
      </S.Card>
    </S.Root>
  );
};

export default DispatchRadar;
