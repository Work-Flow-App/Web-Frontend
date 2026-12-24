import { useEffect } from 'react';
import { useAdvancedMarker } from '../../../../../components/UI/GoogleMap/useAdvancedMarker';

export interface HtmlMarkerProps {
  position: google.maps.LatLngLiteral;
  /** Built by the caller with textContent, never innerHTML, so names can't inject markup. */
  content: HTMLElement;
  zIndex?: number;
  title?: string;
  onClick?: () => void;
}

/**
 * An advanced marker that shows any element, for avatars and labels that the
 * teardrop pins in AdvancedMarker can't draw. Needs a Map ID, like AdvancedMarker.
 */
export const HtmlMarker: React.FC<HtmlMarkerProps> = ({ position, content, zIndex, title, onClick }) => {
  const marker = useAdvancedMarker({ position, title, onClick });

  useEffect(() => {
    if (marker) marker.content = content;
  }, [marker, content]);

  useEffect(() => {
    if (marker) marker.zIndex = zIndex ?? null;
  }, [marker, zIndex]);

  return null;
};
