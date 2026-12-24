import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { GoogleMap, useJsApiLoader } from '@react-google-maps/api';
import { MAP_CONTAINER_STYLE, STATUS_COLORS, STATUS_LABELS } from '../../../../../components/UI/GoogleMap/GoogleMapConst';
import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';
import { splitFarAwayPins } from '../../../../../utils/mapFraming';
import { HtmlMarker } from '../../../../assets/components/MapsList/DispatchRadar/HtmlMarker';
import { buildMapJobs, matchesFilter, type MapFilter } from '../../../../assets/components/MapsList/JobsMap/jobsMapData';
import { buildJobPin } from '../../../../assets/components/MapsList/JobsMap/jobsMapElements';
import { getPanelMapOptions } from '../../../../assets/components/MapsList/shared/panelMapOptions';
import { useFrameMap } from '../../../../assets/components/MapsList/shared/useFrameMap';
import { useJobLocationMarkers } from '../../../dashboardQueries';
import * as S from './LiveJobLocationsWidget.styles';

interface LiveJobLocationsWidgetProps {
  onViewFullMap: () => void;
}

const FRAME_PADDING = { top: 56, bottom: 36, left: 48, right: 84 };

export const LiveJobLocationsWidget: React.FC<LiveJobLocationsWidgetProps> = ({ onViewFullMap }) => {
  const navigate = useNavigate();
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });
  const { markers, isLoading } = useJobLocationMarkers();

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [filter, setFilter] = useState<MapFilter>('ALL');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [viewingFar, setViewingFar] = useState(false);

  const allJobs = useMemo(() => buildMapJobs([], markers), [markers]);
  const visible = useMemo(() => allJobs.filter((job) => matchesFilter(job, filter)), [allJobs, filter]);
  const selected = visible.find((job) => job.id === selectedId);

  // Far-away jobs wait behind a button instead of stretching the map to fit them.
  const framing = useMemo(() => splitFarAwayPins(visible.map((job) => job.location)), [visible]);
  const farCount = framing.far.length;
  const showingFar = viewingFar && farCount > 0;
  useFrameMap(map, showingFar ? framing.far : framing.near, FRAME_PADDING);

  const pins = useMemo(
    () =>
      visible.map((job) => ({
        job,
        element: buildJobPin({
          id: job.number,
          title: job.customerName ?? job.title,
          status: job.status,
          selected: job.id === selectedId,
          dim: false,
          needsWorker: job.needsWorker,
          compact: true,
        }),
      })),
    [visible, selectedId]
  );

  const options = useMemo(
    // Cooperative, so scrolling down the dashboard doesn't get stuck zooming the map
    () => (isLoaded ? { ...getPanelMapOptions(false), gestureHandling: 'cooperative' } : undefined),
    [isLoaded]
  );

  const pickJob = useCallback(
    (id: number, location: google.maps.LatLngLiteral) => {
      setSelectedId(id);
      map?.panTo(location);
      // Clear of the card along the bottom
      map?.panBy(0, 50);
    },
    [map]
  );

  return (
    <S.Container>
      <S.Header>
        <S.TitleText variant="h6">Live Job Locations</S.TitleText>
        <S.ActionLink type="button" onClick={onViewFullMap}>
          View Full Map
        </S.ActionLink>
      </S.Header>

      <S.MapWrapper>
        {loadError && <S.Message>Google Maps could not load. Refresh the page to try again.</S.Message>}
        {!loadError && (isLoading || !isLoaded) && (
          <S.Message>
            <CircularProgress size={30} aria-label="Loading the map" />
          </S.Message>
        )}
        {!loadError && !isLoading && isLoaded && (
          <>
            <GoogleMap
              mapContainerStyle={MAP_CONTAINER_STYLE}
              center={GOOGLE_MAPS_CONFIG.defaultCenter}
              zoom={12}
              options={options}
              onLoad={setMap}
              onUnmount={() => setMap(null)}
              onClick={() => setSelectedId(null)}
            >
              {pins.map(({ job, element }) => (
                <HtmlMarker
                  key={job.id}
                  position={job.location}
                  content={element}
                  title={`Job #${job.number}`}
                  zIndex={job.id === selectedId ? 10 : 2}
                  onClick={() => (job.id === selectedId ? setSelectedId(null) : pickJob(job.id, job.location))}
                />
              ))}
            </GoogleMap>

            {farCount > 0 && !selected && (
              <S.FarButton
                type="button"
                onClick={() => setViewingFar(!showingFar)}
              >
                {showingFar ? 'Back to your area' : `${farCount} ${farCount === 1 ? 'job is' : 'jobs are'} far away · View`}
              </S.FarButton>
            )}

            {allJobs.length === 0 && (
              <S.EmptyNote>No jobs on the map yet. Add an address to a job and it will show here.</S.EmptyNote>
            )}

            {selected && (
              <S.JobCard>
                <S.JobText>
                  <b>
                    {[`Job #${selected.number}`, selected.customerName].filter(Boolean).join(' · ')}
                  </b>
                  <span>{selected.address}</span>
                  <span>
                    {[
                      STATUS_LABELS[selected.status] ?? selected.status,
                      selected.workerName ? `Worker: ${selected.workerName}` : 'No worker yet',
                      selected.scheduledTime,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </S.JobText>
                <S.OpenButton type="button" onClick={() => navigate(`/company/jobs/${selected.id}/details`)}>
                  Open job
                </S.OpenButton>
              </S.JobCard>
            )}
          </>
        )}
      </S.MapWrapper>

      <S.StatusRow role="group" aria-label="Filter the map by job status">
        {Object.entries(STATUS_LABELS).map(([status, label]) => {
          const count = allJobs.filter((job) => job.status === status).length;
          const active = filter === status;
          return (
            <S.StatusButton
              key={status}
              type="button"
              $active={active}
              aria-pressed={active}
              disabled={count === 0 && !active}
              onClick={() => {
                setFilter(active ? 'ALL' : status);
                setSelectedId(null);
                setViewingFar(false);
              }}
            >
              <S.Dot $color={STATUS_COLORS[status]} />
              {label} <b>{count}</b>
            </S.StatusButton>
          );
        })}
      </S.StatusRow>
    </S.Container>
  );
};
