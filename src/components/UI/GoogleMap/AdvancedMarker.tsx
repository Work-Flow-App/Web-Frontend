import { useEffect } from 'react';
import type { MarkerPin } from './GoogleMapConst';
import { createPinElement } from './markerPin';
import { useAdvancedMarker } from './useAdvancedMarker';

export interface AdvancedMarkerProps {
  position: google.maps.LatLngLiteral;
  /** Custom pin; Google's default pin when omitted. */
  pin?: MarkerPin;
  /** Short text drawn inside the pin, e.g. "A". Needs `pin`. */
  label?: string;
  /** Tooltip and accessible name. */
  title?: string;
  onClick?: () => void;
}

/**
 * google.maps.marker.AdvancedMarkerElement for use inside @react-google-maps/api's
 * <GoogleMap>, which has no component for it. The map needs a Map ID.
 */
export const AdvancedMarker: React.FC<AdvancedMarkerProps> = ({ position, pin, label, title, onClick }) => {
  const marker = useAdvancedMarker({ position, title, onClick });

  const color = pin?.color;
  const scale = pin?.scale;
  useEffect(() => {
    if (!marker) return;
    marker.content = color && scale ? createPinElement({ color, scale }, label) : null;
  }, [marker, color, scale, label]);

  return null;
};
