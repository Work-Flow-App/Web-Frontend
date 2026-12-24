import type { AddressResponse, AssetResponse } from '../../workflow-api';
import type { Location } from '../components/UI/GoogleMap/GoogleMap.types';
import { tidyAddress } from './dispatchRadar';

/** Where the backend says an asset is. It is recorded when the asset is assigned or returned, not tracked live. */
export type EquipmentPlaceType = 'WAREHOUSE' | 'JOB_SITE' | 'WORKER_LOCATION' | 'CUSTOM';

export const PLACE_LABELS: Record<EquipmentPlaceType, string> = {
  WAREHOUSE: 'Warehouse',
  JOB_SITE: 'Job site',
  WORKER_LOCATION: 'With worker',
  CUSTOM: 'Other',
};

export type EquipmentFilter = 'ALL' | EquipmentPlaceType;

export interface EquipmentItem {
  id: number;
  name: string;
  tag?: string;
  available: boolean;
  placeType: EquipmentPlaceType;
  address: string;
  location: Location | null;
}

/** Everything standing at one spot, drawn as one pin. */
export interface EquipmentPlace {
  key: string;
  location: Location;
  placeType: EquipmentPlaceType;
  address: string;
  items: EquipmentItem[];
}

const addressText = (address?: AddressResponse): string =>
  tidyAddress(
    [address?.street, address?.city, address?.state, address?.postalCode, address?.country].filter(Boolean).join(', ')
  );

/** Uses the saved coordinates, and only asks Google when an address has none. */
export const locateEquipment = async (
  assets: AssetResponse[],
  geocode: (address: string) => Promise<Location | null>
): Promise<EquipmentItem[]> =>
  Promise.all(
    assets
      .filter((asset) => asset.id != null && !asset.archived)
      .map(async (asset) => {
        const placeType = asset.locationType ?? 'WAREHOUSE';
        const at = asset.address ?? (placeType === 'WAREHOUSE' ? asset.warehouseAddress : undefined);
        const address = addressText(at);
        let location: Location | null = null;
        if (at?.latitude != null && at?.longitude != null) location = { lat: at.latitude, lng: at.longitude };
        else if (address) location = await geocode(address).catch(() => null);
        return {
          id: asset.id!,
          name: asset.name || `Asset #${asset.assetRef ?? asset.id}`,
          tag: asset.assetTag || asset.serialNumber || undefined,
          available: asset.available ?? false,
          placeType,
          address,
          location,
        };
      })
  );

export const matchesEquipment = (item: EquipmentItem, filter: EquipmentFilter, query: string): boolean => {
  if (filter !== 'ALL' && item.placeType !== filter) return false;
  const q = query.trim().toLowerCase();
  return !q || [item.name, item.tag, item.address].some((text) => text?.toLowerCase().includes(q));
};

/** Puts assets at the same spot (to about 10 metres) together, so a full warehouse is one pin. */
export const groupByPlace = (items: EquipmentItem[]): EquipmentPlace[] => {
  const places = new Map<string, EquipmentPlace>();
  items.forEach((item) => {
    if (!item.location) return;
    const key = `${item.location.lat.toFixed(4)},${item.location.lng.toFixed(4)}`;
    const place = places.get(key);
    if (place) place.items.push(item);
    else places.set(key, { key, location: item.location, placeType: item.placeType, address: item.address, items: [item] });
  });
  return [...places.values()];
};
