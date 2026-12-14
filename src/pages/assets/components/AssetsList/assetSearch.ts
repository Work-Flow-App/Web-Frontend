import type { AssetTableRow } from './DataColumn';

type SearchableAsset = Pick<AssetTableRow, 'id' | 'assetRef' | 'name' | 'assetTag' | 'serialNumber'>;

const WORD_SEPARATORS = /[\s\-_/.,()#]+/;

/**
 * Shorter queries only match the start of a word, so typing "m" lists the assets whose
 * name starts with M instead of every asset with an "m" somewhere in it.
 */
const MIN_CONTAINS_LENGTH = 3;

const normalize = (text: string | undefined) => (text ?? '').toLowerCase().trim().replace(/\s+/g, ' ');

const words = (text: string) => text.split(WORD_SEPARATORS).filter(Boolean);

/** The asset's ID as people write it: "97" or "#97". */
const parseAssetId = (query: string): string | null => {
  const digits = query.replace(/^#/, '');
  return /^\d+$/.test(digits) ? String(Number(digits)) : null;
};

/**
 * How well an asset matches the search, best first, or null when it doesn't match.
 * Only the asset ID, name, tag and serial number are searched: every asset has a
 * location such as "Warehouse", so searching it made one letter match the whole list.
 *
 * 0 the ID; 1 the name starts with the query; 2 every query word starts a word of the name;
 * 3 the tag, serial number or ID starts with it; 4 the name, tag or serial number contains it.
 */
export function assetSearchRank(asset: SearchableAsset, rawQuery: string): number | null {
  const query = normalize(rawQuery);
  if (!query) return 0;

  const id = String(asset.assetRef ?? asset.id);
  const queryId = parseAssetId(query);
  if (queryId !== null && id === queryId) return 0;

  const name = normalize(asset.name);
  if (name.startsWith(query)) return 1;

  const nameWords = words(name);
  const queryWords = words(query);
  if (queryWords.length > 0 && queryWords.every((q) => nameWords.some((w) => w.startsWith(q)))) return 2;

  const tag = normalize(asset.assetTag);
  const serial = normalize(asset.serialNumber);
  if (tag.startsWith(query) || serial.startsWith(query) || (queryId !== null && id.startsWith(queryId))) return 3;

  if (query.length >= MIN_CONTAINS_LENGTH && [name, tag, serial].some((field) => field.includes(query))) return 4;

  return null;
}

/** The rows that match the search, best match first, then by name. */
export function searchAssets<T extends SearchableAsset>(rows: T[], query: string): T[] {
  if (!normalize(query)) return rows;

  return rows
    .map((row) => ({ row, rank: assetSearchRank(row, query) }))
    .filter((match): match is { row: T; rank: number } => match.rank !== null)
    .sort((a, b) => a.rank - b.rank || a.row.name.localeCompare(b.row.name, undefined, { numeric: true }))
    .map((match) => match.row);
}

/** The ID a search asks for, e.g. 97 for "#97", or null when it isn't an ID. */
export function searchedAssetId(query: string): number | null {
  const id = parseAssetId(normalize(query));
  return id === null ? null : Number(id);
}

/** Newest asset first, so the IDs run in order and a new asset shows at the top of the list. */
export function byNewestAssetId(a: SearchableAsset, b: SearchableAsset): number {
  return (b.assetRef ?? b.id) - (a.assetRef ?? a.id) || b.id - a.id;
}
