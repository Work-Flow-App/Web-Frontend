import { useEffect, useRef, useState } from 'react';
import { useGoogleMap } from '@react-google-maps/api';
import type { MarkerPin } from './GoogleMapConst';
import { createPinElement } from './markerPin';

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
  const map = useGoogleMap();
  const [marker, setMarker] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;
  const clickable = Boolean(onClick);

  useEffect(() => {
    if (!map) return;
    const created = new google.maps.marker.AdvancedMarkerElement({ map });
    setMarker(created);
    return () => {
      created.map = null;
      setMarker(null);
    };
  }, [map]);

  const { lat, lng } = position;
  useEffect(() => {
    if (marker) marker.position = { lat, lng };
  }, [marker, lat, lng]);

  const color = pin?.color;
  const scale = pin?.scale;
  useEffect(() => {
    if (!marker) return;
    marker.content = color && scale ? createPinElement({ color, scale }, label) : null;
  }, [marker, color, scale, label]);

  useEffect(() => {
    if (marker) marker.title = title ?? '';
  }, [marker, title]);

  useEffect(() => {
    if (!marker || !clickable) return;
    // Google asks for DOM 'gmp-click' events; addListener('click') logs a warning.
    const handleClick = () => onClickRef.current?.();
    marker.gmpClickable = true;
    marker.addEventListener('gmp-click', handleClick);
    return () => {
      marker.removeEventListener('gmp-click', handleClick);
      marker.gmpClickable = false;
    };
  }, [marker, clickable]);

  return null;
};
