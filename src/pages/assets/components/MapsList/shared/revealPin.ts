import type { Location } from '../../../../../components/UI/GoogleMap/GoogleMap.types';

/** Moves a picked pin clear of the card (bottom left on a computer) or the search panel (top on a phone). */
export const revealPin = (map: google.maps.Map | null, location: Location, isPhone: boolean) => {
  if (!map) return;
  map.panTo(location);
  if (isPhone) map.panBy(0, -70);
  else map.panBy(-130, 0);
};
