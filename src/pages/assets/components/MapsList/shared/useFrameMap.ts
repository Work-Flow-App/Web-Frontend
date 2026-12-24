import { useEffect } from 'react';
import type { Location } from '../../../../../components/UI/GoogleMap/GoogleMap.types';

/** In degrees: roughly 250 m */
const STREET_MARGIN = 0.0025;

/** The part of a full-size map its search panel covers. Constants, so passing one never re-frames the map. */
export const PANEL_PADDING = {
  phone: { top: 250, bottom: 80, left: 90, right: 90 },
  desktop: { top: 215, bottom: 80, left: 150, right: 150 },
} satisfies Record<string, google.maps.Padding>;

/** Fits the map to these places, inside the padding. */
export const useFrameMap = (map: google.maps.Map | null, places: Location[], padding: google.maps.Padding) => {
  useEffect(() => {
    if (!map || places.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    // A little room round each place, so one or two pins don't zoom right into a single street.
    // (Zooming out afterwards instead would slide the pins back behind the panel.)
    places.forEach(({ lat, lng }) => {
      bounds.extend({ lat: lat - STREET_MARGIN, lng: lng - STREET_MARGIN });
      bounds.extend({ lat: lat + STREET_MARGIN, lng: lng + STREET_MARGIN });
    });
    map.fitBounds(bounds, padding);
  }, [map, places, padding]);
};
