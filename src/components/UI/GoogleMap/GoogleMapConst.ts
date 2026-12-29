// Single source of truth for job-status pin/chip colors — every place that
// colors something by job status (map pins, InfoWindow chips, the Maps page
// legend/filter chips) must import this rather than keep its own copy, or
// the two silently drift (which is how NEW/CANCELLED previously ended up
// uncolored on the actual map pins while still shown in color in the legend).
export const STATUS_COLORS: Record<string, string> = {
  NEW: '#9c27b0',
  PENDING: '#ff9800',
  IN_PROGRESS: '#2196f3',
  COMPLETED: '#4caf50',
  CANCELLED: '#f44336',
};

/** Every job status, in the order a job moves through them. */
export const STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

/** Non-status color for worker pins, so they're visually distinct from job-status pins instead of falling back to Google's plain default marker. */
export const WORKER_MARKER_COLOR = '#5c6bc0';

export const DIRECTIONS_POLYLINE_OPTIONS = {
  strokeColor: '#1976d2',
  strokeWeight: 5,
  strokeOpacity: 0.85,
};

// The renderer's own start/end markers use the deprecated google.maps.Marker, so
// GoogleMap draws them as advanced markers instead.
export const DIRECTIONS_RENDERER_OPTIONS = {
  suppressMarkers: true,
  polylineOptions: DIRECTIONS_POLYLINE_OPTIONS,
};

export const ROUTE_ENDPOINT_PIN: MarkerPin = { color: DIRECTIONS_POLYLINE_OPTIONS.strokeColor, scale: 1.7 };

export const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '100%',
};

/** A map pin's fill colour and size (1 = the 24-unit pin path at 1px per unit). */
export interface MarkerPin {
  color: string;
  scale: number;
}

/** Teardrop pin, 24×24 units, with its tip at (12, 22). */
export const PIN_PATH = 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z';

/** Pin for a job or worker marker; undefined means Google's default pin. */
export const getMarkerPin = (
  jobStatus: string | undefined,
  isInProgress: boolean,
  isWorker: boolean = false
): MarkerPin | undefined => {
  if (!jobStatus && !isWorker) return undefined;
  return {
    color: jobStatus ? (STATUS_COLORS[jobStatus] ?? '#9e9e9e') : WORKER_MARKER_COLOR,
    scale: isInProgress ? 2.2 : 1.7,
  };
};

/** What to tell the user when Google can't route; `status` is a google.maps.DirectionsStatus. */
export const getDirectionsErrorMessage = (status: string): string => {
  switch (status) {
    case 'ZERO_RESULTS':
      return 'No driving route from your current location to this job.';
    case 'NOT_FOUND':
      return "Couldn't find your location or the job's address on the map.";
    default:
      return 'Could not calculate route. Please try again.';
  }
};

export const getGeolocationErrorMessage = (err: GeolocationPositionError): string => {
  return err.code === err.PERMISSION_DENIED
    ? 'Location access denied. Please allow location access and try again.'
    : 'Could not get your location. Please try again.';
};