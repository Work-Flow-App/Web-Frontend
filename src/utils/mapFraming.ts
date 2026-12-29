import type { Location } from '../components/UI/GoogleMap/GoogleMap.types';
import { haversineMetres } from './dispatchRadar';

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** Anything further than this from the middle of the pins counts as far away, however tight the group is. */
const MIN_FAR_METRES = 150_000;
const FAR_SPREAD_FACTOR = 5;

/**
 * Splits pins into the main group and any far-away ones. One job in another
 * country would otherwise zoom the whole map out to show both. With fewer than
 * three pins there is no "main group", so nothing is treated as far away.
 */
export const splitFarAwayPins = (locations: Location[]): { near: Location[]; far: Location[] } => {
  if (locations.length < 3) return { near: locations, far: [] };

  const centre = { lat: median(locations.map((l) => l.lat)), lng: median(locations.map((l) => l.lng)) };
  const distances = locations.map((l) => haversineMetres(centre, l));
  const limit = Math.max(MIN_FAR_METRES, FAR_SPREAD_FACTOR * median(distances));

  const near: Location[] = [];
  const far: Location[] = [];
  locations.forEach((l, i) => (distances[i] > limit ? far : near).push(l));

  // Never leave the main group empty.
  return near.length === 0 ? { near: locations, far: [] } : { near, far };
};
