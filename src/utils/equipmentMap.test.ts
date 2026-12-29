import { describe, expect, it, vi } from 'vitest';
import { groupByPlace, locateEquipment, matchesEquipment } from './equipmentMap';

const warehouse = { street: '1 Dock Road', city: 'Leeds', latitude: 53.8, longitude: -1.5 };

describe('equipment map', () => {
  it('uses saved coordinates and only looks up addresses without them', async () => {
    const geocode = vi.fn().mockResolvedValue({ lat: 51.5, lng: -0.1 });
    const items = await locateEquipment(
      [
        { id: 1, name: 'Dehumidifier', locationType: 'WAREHOUSE', address: warehouse },
        { id: 2, name: 'Fan', locationType: 'JOB_SITE', address: { street: '5 High St' } },
        { id: 3, name: 'Ladder', locationType: 'WORKER_LOCATION' },
        { id: 4, name: 'Old drill', archived: true, address: warehouse },
      ],
      geocode
    );
    expect(items.map((i) => i.location)).toEqual([{ lat: 53.8, lng: -1.5 }, { lat: 51.5, lng: -0.1 }, null]);
    expect(geocode).toHaveBeenCalledTimes(1);
  });

  it('falls back to the home warehouse only while the asset is there', async () => {
    const items = await locateEquipment(
      [
        { id: 1, locationType: 'WAREHOUSE', warehouseAddress: warehouse },
        { id: 2, locationType: 'JOB_SITE', warehouseAddress: warehouse },
      ],
      async () => null
    );
    expect(items[0].location).toEqual({ lat: 53.8, lng: -1.5 });
    expect(items[1].location).toBeNull();
  });

  it('draws one pin per spot, and filters and searches the items', async () => {
    const items = await locateEquipment(
      [
        { id: 1, name: 'Fan', assetTag: 'F-1', locationType: 'WAREHOUSE', address: warehouse },
        { id: 2, name: 'Pump', locationType: 'WAREHOUSE', address: warehouse },
        { id: 3, name: 'Drill', locationType: 'CUSTOM', address: { latitude: 52, longitude: 0 } },
      ],
      async () => null
    );
    expect(groupByPlace(items).map((p) => p.items.length)).toEqual([2, 1]);
    expect(items.filter((i) => matchesEquipment(i, 'WAREHOUSE', 'f-1')).map((i) => i.name)).toEqual(['Fan']);
  });
});
