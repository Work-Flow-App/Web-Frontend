import { describe, it, expect } from 'vitest';
import { searchAssets, searchedAssetId, byNewestAssetId } from './assetSearch';

const asset = (assetRef: number, name: string, extra: { assetTag?: string; serialNumber?: string } = {}) => ({
  id: assetRef + 1000,
  assetRef,
  name,
  ...extra,
});

const names = (rows: { name: string }[]) => rows.map((row) => row.name);

const assets = [
  asset(1, 'Cement Mixer'),
  asset(2, 'Makita Drill', { assetTag: 'TAG-200' }),
  asset(3, 'Mower'),
  asset(4, 'Ladder', { serialNumber: 'SN-M55' }),
  asset(5, 'Hammer'),
  asset(6, 'Water Pump'),
  asset(97, 'Generator'),
];

describe('searchAssets', () => {
  it('finds assets by the first letter of their name, those starting with it first', () => {
    expect(names(searchAssets(assets, 'm'))).toEqual(['Makita Drill', 'Mower', 'Cement Mixer']);
  });

  it('does not match on letters in the middle of words for short queries', () => {
    expect(names(searchAssets(assets, 'm'))).not.toContain('Hammer');
    expect(names(searchAssets(assets, 'w'))).toEqual(['Water Pump']);
  });

  it('matches anywhere in the name once the query is 3 letters or more', () => {
    expect(names(searchAssets(assets, 'amm'))).toEqual(['Hammer']);
  });

  it('matches words in any order', () => {
    expect(names(searchAssets(assets, 'pump wat'))).toEqual(['Water Pump']);
  });

  it('puts the asset with that ID first, then IDs starting with it', () => {
    const rows = [...assets, asset(9, 'Saw')];
    expect(names(searchAssets(rows, '9'))).toEqual(['Saw', 'Generator']);
    expect(names(searchAssets(rows, '#97'))).toEqual(['Generator']);
  });

  it('matches the start of the tag and serial number', () => {
    expect(names(searchAssets(assets, 'tag-2'))).toEqual(['Makita Drill']);
    expect(names(searchAssets(assets, 'sn-m'))).toEqual(['Ladder']);
  });

  it('returns every row in its order when the search is empty', () => {
    expect(searchAssets(assets, '  ')).toBe(assets);
  });
});

describe('searchedAssetId', () => {
  it('reads an ID with or without #', () => {
    expect(searchedAssetId('97')).toBe(97);
    expect(searchedAssetId(' #097 ')).toBe(97);
    expect(searchedAssetId('drill')).toBeNull();
  });
});

describe('byNewestAssetId', () => {
  it('orders by asset ID, newest first', () => {
    expect([asset(3, 'c'), asset(10, 'a'), asset(1, 'b')].sort(byNewestAssetId).map((a) => a.assetRef)).toEqual([
      10, 3, 1,
    ]);
  });
});
