import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleMap as GoogleMapComponent, useJsApiLoader } from '@react-google-maps/api';
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined';
import WrongLocationOutlinedIcon from '@mui/icons-material/WrongLocationOutlined';
import { Alert, CircularProgress, Typography, useMediaQuery, useTheme } from '@mui/material';
import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';
import { MAP_CONTAINER_STYLE, STATUS_COLORS, STATUS_LABELS } from '../../../../../components/UI/GoogleMap/GoogleMapConst';
import type { PlaceDetails } from '../../../../../components/UI/GoogleMap/GoogleMap.types';
import type { JobResponse, WorkerResponse } from '../../../../../services/api';
import { jobWorkflowService } from '../../../../../services/api/jobWorkflow';
import { splitFarAwayPins } from '../../../../../utils/mapFraming';
import { getInitials } from '../../../../../utils/getInitials';
import { HtmlMarker } from '../DispatchRadar/HtmlMarker';
import { WORKER_COLORS } from '../DispatchRadar/radarElements';
import {
  buildMapJobs,
  buildProgressMap,
  findJobsMissingFromMap,
  directionsUrl,
  matchesFilter,
  matchesSearch,
  type JobProgress,
  type MapFilter,
  type MapJob,
} from './jobsMapData';
import { buildJobPin, buildTeamPin, colorForStatus } from './jobsMapElements';
import { MapSearchField } from '../shared/MapSearchField';
import { getPanelMapOptions } from '../shared/panelMapOptions';
import { revealPin } from '../shared/revealPin';
import { PANEL_PADDING, useFrameMap } from '../shared/useFrameMap';
import * as S from './JobsMap.styles';

const MOST_PINS = 250;

export interface JobsMapProps {
  jobs: JobResponse[];
  workers: WorkerResponse[];
  jobMarkers: PlaceDetails[];
  workerMarkers: PlaceDetails[];
  /** Sends the person to the Dispatch view with this job picked. */
  onFindWorker: (jobId: number) => void;
}

/** Below this zoom the pins shrink to just their number, so a busy area stays readable. */
const COMPACT_BELOW_ZOOM = { phone: 15, desktop: 11 };

const STATUS_FILTERS: { value: MapFilter; label: string; dot?: string }[] = [
  { value: 'ALL', label: 'All' },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label, dot: STATUS_COLORS[value] })),
];

export const JobsMap: React.FC<JobsMapProps> = ({ jobs, workers, jobMarkers, workerMarkers, onFindWorker }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isPhone = useMediaQuery(theme.breakpoints.down('md'));

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [zoom, setZoom] = useState(12);
  const [view, setView] = useState<google.maps.LatLngBounds | null>(null);

  const [filter, setFilter] = useState<MapFilter>('ALL');
  const [query, setQuery] = useState('');
  const [resultsOpen, setResultsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showTeam, setShowTeam] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number | null>(null);
  const [satellite, setSatellite] = useState(false);
  const [missingOpen, setMissingOpen] = useState(false);
  const [viewingFar, setViewingFar] = useState(false);
  const [progress, setProgress] = useState<Map<number, JobProgress>>(new Map());

  // One call gives every job's steps, so each in-progress pin can show how far along it is.
  useEffect(() => {
    let cancelled = false;
    jobWorkflowService
      .getAllJobWorkflows()
      .then((res) => {
        if (!cancelled) setProgress(buildProgressMap(res.data ?? []));
      })
      .catch(() => {
        // Without steps the pins simply show no ring.
      });
    return () => {
      cancelled = true;
    };
  }, [jobs]);

  const allJobs = useMemo(() => buildMapJobs(jobs, jobMarkers, progress), [jobs, jobMarkers, progress]);
  const visible = useMemo(
    () => allJobs.filter((j) => matchesFilter(j, filter) && matchesSearch(j, query)),
    [allJobs, filter, query]
  );

  const counts = useMemo(
    () => new Map(
        [...STATUS_FILTERS.map((f) => f.value), 'NEEDS_WORKER'].map((f) => [f, allJobs.filter((j) => matchesFilter(j, f)).length])
      ),
    [allJobs]
  );
  const missing = useMemo(() => findJobsMissingFromMap(jobs, allJobs), [jobs, allJobs]);

  // Far-away jobs wait behind a button instead of stretching the map to fit them.
  const framing = useMemo(() => splitFarAwayPins(visible.map((j) => j.location)), [visible]);
  const isFar = useCallback(
    (job: MapJob) => framing.far.some((l) => l.lat === job.location.lat && l.lng === job.location.lng),
    [framing]
  );
  const farJobs = useMemo(() => visible.filter(isFar), [visible, isFar]);

  const selected = useMemo(() => visible.find((j) => j.id === selectedId) ?? null, [visible, selectedId]);

  useFrameMap(map, viewingFar ? framing.far : framing.near, isPhone ? PANEL_PADDING.phone : PANEL_PADDING.desktop);

  useEffect(() => {
    if (viewingFar && farJobs.length === 0) setViewingFar(false);
  }, [viewingFar, farJobs.length]);

  useEffect(() => {
    if (!map) return;
    const zoomed = map.addListener('zoom_changed', () => setZoom(map.getZoom() ?? 12));
    const rested = map.addListener('idle', () => setView(map.getBounds() ?? null));
    return () => {
      zoomed.remove();
      rested.remove();
    };
  }, [map]);

  const compact = zoom < (isPhone ? COMPACT_BELOW_ZOOM.phone : COMPACT_BELOW_ZOOM.desktop);

  const workerColor = useCallback(
    (workerId: number) => WORKER_COLORS[Math.abs(workerId) % WORKER_COLORS.length],
    []
  );

  // Profile pictures, when someone has one.
  const photoById = useMemo(() => {
    const m = new Map<number, string>();
    workers.forEach((w) => {
      if (w.id != null && w.photoUrl) m.set(w.id, w.photoUrl);
    });
    return m;
  }, [workers]);
  const photoByName = useMemo(() => {
    const m = new Map<string, string>();
    workers.forEach((w) => {
      if (w.name && w.photoUrl) m.set(w.name, w.photoUrl);
    });
    return m;
  }, [workers]);

  // Thousands of pins make the map crawl, so only the ones being looked at are drawn
  const drawn = useMemo(() => {
    if (visible.length <= MOST_PINS) return visible;
    const inView = view ? visible.filter((job) => view.contains(job.location)) : visible;
    const first = inView.filter((job) => job.id === selected?.id || job.needsWorker || job.status === 'IN_PROGRESS');
    return inView.length <= MOST_PINS ? inView : [...new Set([...first, ...inView])].slice(0, MOST_PINS);
  }, [visible, view, selected]);
  const crowded = visible.length > MOST_PINS && drawn.length === MOST_PINS;

  const pins = useMemo(
    () =>
      drawn.map((job) => ({
        job,
        element: buildJobPin({
          id: job.number,
          title: job.title,
          status: job.status,
          selected: job.id === selected?.id,
          dim: Boolean(selected) && job.id !== selected?.id,
          needsWorker: job.needsWorker,
          compact,
          workerInitial: job.workerName ? getInitials(job.workerName, '?').slice(0, 1) : undefined,
          progress: job.progress,
          workerPhotoUrl: job.workerName ? photoByName.get(job.workerName) : undefined,
        }),
      })),
    [drawn, selected, compact, photoByName]
  );

  const teamPins = useMemo(
    () =>
      workerMarkers
        .filter((m) => m.workerData)
        .map((m) => {
          const w = m.workerData!;
          return {
            id: w.workerId,
            location: m.location,
            element: buildTeamPin(
              getInitials(w.workerName, '?').slice(0, 1),
              workerColor(w.workerId),
              w.workerName.trim().split(/\s+/)[0] || w.workerName,
              photoById.get(w.workerId)
            ),
          };
        }),
    [workerMarkers, workerColor, photoById]
  );

  // On a phone an open list reaches the bottom of the map, where these buttons sit
  const panelCoversMap = isPhone && (missingOpen || (resultsOpen && Boolean(query.trim())));

  const pickFilter = (next: MapFilter) => {
    setFilter(next);
    setSelectedId(null);
    setSelectedWorkerId(null);
    setMissingOpen(false);
  };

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

  const detail = selected
    ? [selected.customerName, selected.address].filter(Boolean).join(' · ')
    : '';

  const selectedWorker = showTeam ? workers.find((w) => w.id === selectedWorkerId) : undefined;
  const card = selected ? (
    <JobCard job={selected} detail={detail} navigate={navigate} onFindWorker={onFindWorker} />
  ) : selectedWorker ? (
    <WorkerCard
      worker={selectedWorker}
      jobs={jobs.filter((j) => !j.archived && j.assignedWorkerIds?.includes(selectedWorker.id!))}
      onOpenJob={(id) => navigate(`/company/jobs/${id}/details`)}
    />
  ) : null;

  return (
    <S.Root>
      <S.MapArea>
        <GoogleMapComponent
          mapContainerStyle={MAP_CONTAINER_STYLE}
          center={GOOGLE_MAPS_CONFIG.defaultCenter}
          zoom={12}
          options={getPanelMapOptions(isPhone)}
          onLoad={setMap}
          onUnmount={() => setMap(null)}
          mapTypeId={satellite ? 'hybrid' : 'roadmap'}
          onClick={() => {
            setSelectedId(null);
            setSelectedWorkerId(null);
          }}
        >
          {pins.map(({ job, element }) => (
            <HtmlMarker
              key={`job-${job.id}`}
              position={job.location}
              content={element}
              title={`#${job.number} ${job.title}`}
              zIndex={job.id === selected?.id ? 10 : 2}
              onClick={() => {
                setSelectedWorkerId(null);
                setSelectedId(job.id === selectedId ? null : job.id);
                if (job.id !== selectedId) revealPin(map, job.location, isPhone);
              }}
            />
          ))}
          {showTeam &&
            teamPins.map((t) => (
              <HtmlMarker
                key={`team-${t.id}`}
                position={t.location}
                content={t.element}
                zIndex={t.id === selectedWorkerId ? 11 : 3}
                onClick={() => {
                  setSelectedId(null);
                  setSelectedWorkerId(t.id === selectedWorkerId ? null : t.id);
                  if (t.id !== selectedWorkerId) revealPin(map, t.location, isPhone);
                }}
              />
            ))}
        </GoogleMapComponent>

        <S.TopBar>
          <S.SearchCard>
            <MapSearchField
              value={query}
              placeholder={isPhone ? 'Search jobs' : 'Search a job, customer or street'}
              label="Search jobs"
              onChange={(value) => {
                setQuery(value);
                setResultsOpen(Boolean(value));
                setMissingOpen(false);
              }}
              onFocus={() => setResultsOpen(true)}
              onEscape={() => setResultsOpen(false)}
            />

            {resultsOpen && query.trim() && (
              <S.Results role="listbox" aria-label="Matching jobs">
                {visible.slice(0, 5).map((job) => (
                  <S.ResultRow
                    key={job.id}
                    type="button"
                    role="option"
                    aria-selected={job.id === selected?.id}
                    onClick={() => {
                      setSelectedId(job.id);
                      setResultsOpen(false);
                      revealPin(map, job.location, isPhone);
                    }}
                  >
                    <S.ResultBadge badge={colorForStatus(job.status)}>{job.status === 'COMPLETED' ? '✓' : job.number}</S.ResultBadge>
                    <span className="text">
                      <b>{job.title}</b>
                      <span>{[job.customerName, job.address].filter(Boolean).join(' · ') || 'No address'}</span>
                    </span>
                  </S.ResultRow>
                ))}
                {visible.length === 0 && <S.NoResults>No jobs match "{query.trim()}"</S.NoResults>}
              </S.Results>
            )}

            <S.StatusGrid role="group" aria-label="Filter jobs by status">
              {STATUS_FILTERS.map((f) => (
                <S.StatusButton
                  key={f.value}
                  type="button"
                  active={filter === f.value}
                  aria-pressed={filter === f.value}
                  onClick={() => pickFilter(f.value)}
                >
                  <span className="count">{counts.get(f.value) ?? 0}</span>
                  <span className="label">
                    {f.dot && <S.Dot dot={f.dot} />}
                    {f.label}
                  </span>
                </S.StatusButton>
              ))}
            </S.StatusGrid>

            <S.TodoRow>
              <S.TodoButton
                type="button"
                active={filter === 'NEEDS_WORKER'}
                aria-pressed={filter === 'NEEDS_WORKER'}
                disabled={!counts.get('NEEDS_WORKER') && filter !== 'NEEDS_WORKER'}
                onClick={() => pickFilter(filter === 'NEEDS_WORKER' ? 'ALL' : 'NEEDS_WORKER')}
              >
                <PersonSearchOutlinedIcon />
                Needs worker <span className="count">{counts.get('NEEDS_WORKER') ?? 0}</span>
              </S.TodoButton>
              <S.TodoButton
                type="button"
                active={missingOpen}
                aria-expanded={missingOpen}
                disabled={missing.length === 0}
                onClick={() => setMissingOpen((open) => !open)}
              >
                <WrongLocationOutlinedIcon />
                Not on map <span className="count">{missing.length}</span>
              </S.TodoButton>
            </S.TodoRow>

            {missingOpen && missing.length > 0 && (
              <S.MissingList>
                <S.MissingHint>These jobs have no address, or one Google can’t find. Open a job to add it.</S.MissingHint>
                {missing.map((job) => (
                  <JobRow key={job.id} job={job} onOpen={(id) => navigate(`/company/jobs/${id}/details`)} />
                ))}
              </S.MissingList>
            )}
          </S.SearchCard>
        </S.TopBar>

        {farJobs.length > 0 && !panelCoversMap && (
          <S.TopRight sx={isPhone ? { top: 'auto', bottom: 30, right: 'auto', left: 12 } : undefined}>
            <S.Floating type="button" onClick={() => setViewingFar((v) => !v)}>
              {viewingFar
                ? isPhone
                  ? 'Back'
                  : 'Back to your area'
                : isPhone
                  ? `${farJobs.length} far away`
                  : `${farJobs.length} ${farJobs.length === 1 ? 'job is' : 'jobs are'} far away · View`}
            </S.Floating>
          </S.TopRight>
        )}

        {!panelCoversMap && (
          <S.BottomRight>
            {crowded && (
              <S.Floating type="button" onClick={() => map?.setZoom((map.getZoom() ?? 12) + 2)}>
                Too many jobs to show. Zoom in
              </S.Floating>
            )}
            {!isPhone && (
              <S.Floating type="button" aria-pressed={satellite} onClick={() => setSatellite((v) => !v)}>
                Satellite <S.Switch on={satellite} />
              </S.Floating>
            )}
            <S.Floating
              type="button"
              aria-pressed={showTeam}
              onClick={() => {
                setShowTeam((v) => !v);
                setSelectedWorkerId(null);
              }}
            >
              Show team <S.Switch on={showTeam} />
            </S.Floating>
          </S.BottomRight>
        )}

        {visible.length === 0 && (
          <S.Card sx={{ left: '50%', bottom: 'auto', top: '45%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
            <Typography fontWeight={700}>No jobs match</Typography>
            <Typography variant="body2" color="text.secondary">
              Try a different filter or clear the search.
            </Typography>
          </S.Card>
        )}

        {!isPhone && card}
      </S.MapArea>

      {isPhone && card}
    </S.Root>
  );
};

const JobRow: React.FC<{ job: JobResponse; onOpen: (id: number) => void }> = ({ job, onOpen }) => {
  const number = job.jobRef ?? job.id;
  return (
    <S.ResultRow type="button" onClick={() => onOpen(job.id!)}>
      <S.ResultBadge badge={colorForStatus(job.status ?? '')}>{number}</S.ResultBadge>
      <span className="text">
        <b>{job.templateName || `Job #${number}`}</b>
        <span>{[STATUS_LABELS[job.status ?? ''], job.customerName].filter(Boolean).join(' · ')}</span>
      </span>
    </S.ResultRow>
  );
};

/** Someone's phone number and jobs. Their pin sits at a job, not at a tracked position. */
const WorkerCard: React.FC<{ worker: WorkerResponse; jobs: JobResponse[]; onOpenJob: (id: number) => void }> = ({
  worker,
  jobs,
  onOpenJob,
}) => {
  const phone = worker.mobile || worker.telephone;
  return (
    <S.Card>
      <Typography variant="h3" sx={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
        {worker.name}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}. Shown at their current or last job.
      </Typography>
      <S.MissingList>
        {jobs.map((job) => (
          <JobRow key={job.id} job={job} onOpen={onOpenJob} />
        ))}
      </S.MissingList>
      {phone && (
        <S.Actions>
          <S.ActionButton type="button" kind="ink" onClick={() => window.location.assign(`tel:${phone.replace(/\s+/g, '')}`)}>
            Call {phone}
          </S.ActionButton>
        </S.Actions>
      )}
    </S.Card>
  );
};

interface JobCardProps {
  job: MapJob;
  detail: string;
  navigate: ReturnType<typeof useNavigate>;
  onFindWorker: (jobId: number) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, detail, navigate, onFindWorker }) => (
  <S.Card>
    <S.StatusTag tint={colorForStatus(job.status)}>
      #{job.number} · {job.needsWorker ? 'needs a worker' : (STATUS_LABELS[job.status] ?? job.status).toLowerCase()}
    </S.StatusTag>
    <Typography variant="h3" sx={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', mt: 1, mb: 0.5 }}>
      {job.title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {detail || 'No address'}
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
      {job.workerName ? `Worker: ${job.workerName}` : 'No worker yet'}
    </Typography>
    {job.progress && (
      <>
        <S.Bar sx={{ mt: 1.25 }}>
          <span style={{ width: `${(100 * job.progress.done) / job.progress.total}%` }} />
        </S.Bar>
        <Typography variant="body2" sx={{ mt: 0.75 }}>
          <b>
            Step {Math.min(job.progress.done + 1, job.progress.total)} of {job.progress.total}
          </b>
          {job.progress.currentStep ? `: ${job.progress.currentStep}` : ''}
        </Typography>
      </>
    )}
    <S.Actions>
      {job.needsWorker && (
        <S.ActionButton type="button" kind="lime" onClick={() => onFindWorker(job.id)}>
          Find a worker
        </S.ActionButton>
      )}
      <S.ActionButton type="button" kind="ink" onClick={() => navigate(`/company/jobs/${job.id}/details`)}>
        Open job
      </S.ActionButton>
    </S.Actions>
    <S.Actions sx={{ mt: 1 }}>
      <S.ActionButton
        type="button"
        kind="ghost"
        onClick={() => window.open(directionsUrl(job.location), '_blank', 'noopener,noreferrer')}
      >
        Directions
      </S.ActionButton>
    </S.Actions>
  </S.Card>
);
