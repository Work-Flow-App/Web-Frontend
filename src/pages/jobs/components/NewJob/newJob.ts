import dayjs from 'dayjs';
import type {
  AddressResponse,
  ClientResponse,
  CustomerResponse,
  JobCreateRequest,
  JobResponse,
  JobTemplateResponse,
  JobUpdateRequest,
  WorkerResponse,
} from '../../../../services/api';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap';
import { parseAddressFieldValue, type StructuredAddressFieldValue } from '../../../../utils/customAddressField';
import { extractFieldValue } from '../../../../utils/fieldValueHelper';
import { formatAddress } from '../../../../utils/googleGeocoding';
import type { Box } from '../../../templates/components/JobForm/boxes';

export type JobAddress = StructuredAddressFieldValue;
/** A customer or client: one that exists has an id, a new one is made together with the job */
export interface Party {
  id?: number;
  name: string;
  telephone?: string;
  email?: string;
  address?: JobAddress | null;
}
export type Values = Record<number, string | JobAddress>;
export type LineKey = 'customer' | 'type' | 'workflow' | 'address' | 'workers' | 'details';

export const LINES: { key: LineKey; name: string }[] = [
  { key: 'customer', name: 'Customer' },
  { key: 'type', name: 'Job template' },
  { key: 'workflow', name: 'Workflow' },
  { key: 'address', name: 'Address' },
  { key: 'workers', name: 'Workers' },
  { key: 'details', name: 'Details' },
];

/** What the lines need to know, for a job that's being added and for one that's being changed */
export interface JobInProgress {
  /** The job exists already */
  saved: boolean;
  customers: Party[];
  clients: Party[];
  customer: Party | null;
  payer: Party | null;
  address: JobAddress | null;
  /** The job's address is also saved as the new customer's own */
  saveAddress: boolean;
  template?: JobTemplateResponse;
  boxes: Box[];
  boxesReady: boolean;
  boxesFailed: boolean;
  values: Values;
  problems: Problem[];
  pickCustomer: (party: Party) => void;
  setCustomer: (party: Party) => void;
  setPayer: (party: Party | null) => void;
  setAddress: (address: JobAddress | null, own?: boolean) => void;
  setSaveAddress: (save: boolean) => void;
  setValue: (id: number, value: string | JobAddress) => void;
  setOpen: (line: LineKey | null) => void;
  next: (...answered: LineKey[]) => void;
  retryBoxes: () => void;
}

export const namesOf = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? ''));

const firstOf = (name = '') => name.trim().split(/\s+/)[0];
/** "Robert and Maya". Two with the same first name keep their whole name. */
export const shortNames = (workers: WorkerResponse[], ids: number[] = []) =>
  namesOf(
    ids.flatMap((id) => {
      const name = workers.find((worker) => worker.id === id)?.name;
      if (!name) return [];
      return [workers.filter((worker) => firstOf(worker.name) === firstOf(name)).length > 1 ? name : firstOf(name)];
    })
  );

const addressOf = (from?: AddressResponse | null): JobAddress | null =>
  from && formatAddress(from)
    ? {
        street: from.street ?? '',
        city: from.city ?? '',
        state: from.state ?? '',
        postalCode: from.postalCode ?? '',
        country: from.country ?? '',
        latitude: from.latitude ?? null,
        longitude: from.longitude ?? null,
      }
    : null;

export const customerParty = (customer: CustomerResponse): Party => {
  const { houseNumber, street, county, ...rest } = customer.address ?? {};
  return {
    id: customer.id,
    name: customer.name || 'No name',
    telephone: customer.telephone || customer.mobile || undefined,
    email: customer.email || undefined,
    address: addressOf({ ...rest, street: [houseNumber, street].filter(Boolean).join(' '), state: county }),
  };
};
export const clientParty = (client: ClientResponse): Party => ({
  id: client.id,
  name: client.name || 'No name',
  telephone: client.telephone || client.mobile || undefined,
  email: client.email || undefined,
});

/** Only the street line goes in the street: the town and postcode have their own place */
export const placeToAddress = (place: PlaceDetails): JobAddress => ({
  street: place.streetLine || place.address,
  city: place.city ?? '',
  state: place.state ?? '',
  postalCode: place.postalCode ?? '',
  country: place.country ?? '',
  latitude: place.isManualAddressOnly ? null : place.location.lat,
  longitude: place.isManualAddressOnly ? null : place.location.lng,
});

const digits = (text: string) => text.replace(/\D/g, '');
/** People whose name, phone, email or address has what was typed. Those whose name starts with it come first. */
export const findParties = (all: Party[], typed: string, most: number): Party[] => {
  const wanted = typed.trim().toLowerCase();
  if (!wanted) return all.slice(0, most);
  const number = /[a-z]/.test(wanted) ? '' : digits(wanted);
  return all
    .filter(
      ({ name, telephone, email, address }) =>
        [name, email, formatAddress(address)].some((text) => text?.toLowerCase().includes(wanted)) ||
        (number.length > 2 && digits(telephone ?? '').includes(number))
    )
    .sort((a, b) => Number(b.name.toLowerCase().startsWith(wanted)) - Number(a.name.toLowerCase().startsWith(wanted)))
    .slice(0, most);
};

// ── The boxes of the template ────────────────────────────────────────────────

const isFilled = (value?: string | JobAddress) => (typeof value === 'string' ? value.trim() !== '' : Boolean(value));
const asNumber = (text: string) => text.replace(/\s/g, '');

/** Boxes that ask for what the customer already told us, by their exact name */
const KNOWN: [RegExp, (party: Party, address: JobAddress | null) => string | undefined][] = [
  [/^(customer )?name$/, (party) => party.name],
  [/^(customer |mobile )?(phone|telephone|mobile)( number)?$/, (party) => party.telephone],
  [/^(customer )?email( address)?$/, (party) => party.email],
  [/^(job |site |customer )?address$/, (_, address) => formatAddress(address)],
  [/^(postcode|post code|postal code|zip code)$/, (_, address) => address?.postalCode],
];

/** What was typed, and the customer's own details in the boxes nobody touched yet */
export const withKnown = (boxes: Box[], typed: Values, party: Party | null, address: JobAddress | null): Values => {
  if (!party) return typed;
  const known: Values = {};
  for (const box of boxes) {
    if (box.kind === 'address' && /^(job |site |customer )?address$/.test(box.label.trim().toLowerCase()) && address?.street) known[box.id] = address;
    if (box.kind !== 'words' && box.kind !== 'phone') continue;
    const value = KNOWN.find(([name]) => name.test(box.label.trim().toLowerCase()))?.[1](party, address);
    if (value) known[box.id] = value;
  }
  return { ...known, ...typed };
};

export interface Problem {
  box: Box;
  text: string;
}
export const problemsIn = (boxes: Box[], values: Values): Problem[] =>
  boxes.flatMap((box) => {
    const value = values[box.id];
    if (!isFilled(value)) return box.must ? [{ box, text: 'Needed' }] : [];
    // The API stops with an error on anything that isn't a plain number
    if (box.kind === 'number' && !/^-?(\d+(\.\d+)?|\.\d+)$/.test(asNumber(String(value)))) return [{ box, text: 'Numbers only' }];
    return [];
  });

export const toFieldValues = (boxes: Box[], values: Values): NonNullable<JobCreateRequest['fieldValues']> =>
  Object.fromEntries(
    boxes.flatMap((box): [number, string | JobAddress][] => {
      const value = values[box.id];
      if (!isFilled(value)) return [];
      if (typeof value !== 'string') return [[box.id, value]];
      if (box.kind === 'date') return [[box.id, `${value}T00:00:00`]];
      return [[box.id, box.kind === 'number' ? asNumber(value) : value.trim()]];
    })
  );

/** What is filled in, in words */
export const saidIn = (boxes: Box[], values: Values): string[] =>
  boxes.flatMap((box) => {
    const value = values[box.id];
    if (!isFilled(value)) return [];
    if (typeof value !== 'string') return [formatAddress(value)];
    if (box.kind === 'yesno') return [value === 'true' ? box.label : `${box.label}: no`];
    return [box.kind === 'date' ? dayjs(value).format('D MMM YYYY') : value.trim()];
  });

/** The answers of an earlier job. Its dates are left out: a new job is on another day. */
export const valuesFromJob = (boxes: Box[], job: JobResponse): Values => {
  const values: Values = {};
  for (const box of boxes) {
    const raw = job.fieldValues?.[box.id];
    if (raw == null || box.kind === 'date') continue;
    if (box.kind === 'address') {
      const address = parseAddressFieldValue(raw);
      if (address) values[box.id] = address;
      continue;
    }
    const value = extractFieldValue(raw);
    if (value && (box.kind !== 'list' || box.choices.includes(value))) values[box.id] = value;
  }
  return values;
};
/** Every answer a job has now, to change them */
export const valuesOfJob = (boxes: Box[], job: JobResponse): Values => {
  const values: Values = {};
  for (const box of boxes) {
    const raw = job.fieldValues?.[box.id];
    if (raw == null) continue;
    const value = box.kind === 'address' ? parseAddressFieldValue(raw) : extractFieldValue(raw);
    if (value) values[box.id] = box.kind === 'date' && typeof value === 'string' ? value.split('T')[0] : value;
  }
  return values;
};

const same = (a: Values[number] | null | undefined, b: Values[number] | null | undefined) => (isFilled(a ?? undefined) ? JSON.stringify(a) : '') === (isFilled(b ?? undefined) ? JSON.stringify(b) : '');

/** Boxes that were changed */
export const changedBoxes = (boxes: Box[], before: Values, now: Values) => boxes.filter((box) => !same(before[box.id], now[box.id]));

/** Only the answers that changed. One that was emptied is sent as null, which takes it away. */
export const changedFieldValues = (boxes: Box[], before: Values, now: Values): JobUpdateRequest['fieldValues'] => {
  const changed = changedBoxes(boxes, before, now);
  return { ...Object.fromEntries(changed.map((box) => [box.id, null])), ...toFieldValues(changed, now) };
};

/** The whole address: a part left out would keep what it was, such as the old postcode */
export const addressRequest = ({ latitude, longitude, ...words }: JobAddress): NonNullable<JobUpdateRequest['address']> => ({
  ...words,
  ...(latitude != null && longitude != null && { latitude, longitude }),
});

export const addressFromJob = (job: JobResponse) => addressOf(job.address);

export const shortDate = (date?: string) => {
  const day = dayjs(date);
  if (!date || !day.isValid()) return '';
  return day.format(day.year() === dayjs().year() ? 'D MMMM' : 'D MMMM YYYY');
};
