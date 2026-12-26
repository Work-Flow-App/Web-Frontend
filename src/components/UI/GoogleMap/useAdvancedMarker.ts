import { useEffect, useRef, useState } from 'react';
import { useGoogleMap } from '@react-google-maps/api';

interface AdvancedMarkerOptions {
  position: google.maps.LatLngLiteral;
  /** Tooltip and accessible name. */
  title?: string;
  onClick?: () => void;
}

/**
 * Puts a google.maps.marker.AdvancedMarkerElement on the map around it, keeps it in place
 * and takes it away again. The caller fills in what it shows.
 */
export const useAdvancedMarker = ({ position, title, onClick }: AdvancedMarkerOptions) => {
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

  return marker;
};
