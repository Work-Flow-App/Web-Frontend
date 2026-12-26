import { describe, expect, it } from 'vitest';
import { boxesFrom } from '../../../templates/components/JobForm/boxes';
import { addressRequest, changedFieldValues, customerParty, findParties, namesOf, placeToAddress, problemsIn, saidIn, shortNames, toFieldValues, valuesFromJob, valuesOfJob, withKnown, type Values } from './newJob';

const boxes = boxesFrom([
  { id: 1, label: 'Kind of job', jobFieldType: 'DROPDOWN', options: 'Blocked drain, Repair', required: true },
  { id: 2, label: 'Last service', jobFieldType: 'DATE' },
  { id: 3, label: 'Rooms', jobFieldType: 'NUMBER' },
  { id: 4, label: 'We have the keys', jobFieldType: 'BOOLEAN' },
  { id: 5, label: 'Customer Name', jobFieldType: 'TEXT' },
  { id: 6, label: 'Site contact phone', jobFieldType: 'TEXT', options: '__PHONE__' },
  { id: 7, label: 'Postcode', jobFieldType: 'TEXT' },
]);
const priya = customerParty({ id: 5, name: 'Priya Shah', telephone: '07700 900123', address: { houseNumber: '14', street: 'Mill Road', city: 'Southport', county: 'Merseyside', postalCode: 'PR8 1AA' } });
const customers = [priya, { id: 6, name: 'Dana Smith' }, { id: 7, name: 'Robert Hill Homes' }];
const workers = [{ id: 1, name: 'Robert Hill' }, { id: 2, name: 'Maya Singh' }, { id: 3, name: 'Sam Cole' }, { id: 4, name: 'Sam Lee' }];

describe('new job', () => {
  it('joins the house number and street', () => expect(priya.address).toMatchObject({ street: '14 Mill Road', state: 'Merseyside', latitude: null }));
  it('has no address when nothing is known', () => expect(customerParty({ id: 1, name: 'A', address: { street: '' } }).address).toBeNull());
  it('finds people by phone without the spaces, by address and by name', () => {
    expect(findParties(customers, '0770090', 5)).toEqual([priya]);
    expect(findParties(customers, 'mill', 5)).toEqual([priya]);
    expect(findParties(customers, 'dana', 5)[0].id).toBe(6);
    expect(findParties(customers, '14', 5)).toEqual([priya]);
  });
  it('needs what must be filled in, and plain numbers', () => {
    expect(problemsIn(boxes, {}).map((one) => one.text)).toEqual(['Needed']);
    expect(problemsIn(boxes, { 1: 'Repair', 3: 'three' }).map((one) => one.text)).toEqual(['Numbers only']);
    expect(problemsIn(boxes, { 1: 'Repair', 3: '1 200.5' })).toEqual([]);
  });
  it('sends values the way the API wants them', () => {
    expect(toFieldValues(boxes, { 1: 'Repair', 2: '2026-12-24', 3: '1 200', 4: 'false', 5: '  ' })).toEqual({ 1: 'Repair', 2: '2026-12-24T00:00:00', 3: '1200', 4: 'false' });
  });
  it('fills in what the customer already told us, and never over what was typed', () => {
    expect(withKnown(boxes, {}, priya, priya.address!)).toEqual({ 5: 'Priya Shah', 7: 'PR8 1AA' });
    expect(withKnown(boxes, { 5: '' }, priya, null)[5]).toBe('');
  });
  it('copies an earlier job without its dates or choices that are gone', () => {
    const job = { fieldValues: { 1: { value: 'Old choice' }, 2: { value: '2026-01-01T00:00:00' }, 4: { value: true }, 3: { value: 2 } } } as never;
    expect(valuesFromJob(boxes, job)).toEqual({ 3: '2', 4: 'true' });
  });
  it('sends only the answers that changed, and null for one that was emptied', () => {
    const job = { fieldValues: { 1: { value: 'Repair' }, 2: { value: '2026-01-01T00:00:00' }, 3: { value: 2 }, 5: { value: 'Al' } } } as never;
    const before = valuesOfJob(boxes, job);
    expect(before).toEqual({ 1: 'Repair', 2: '2026-01-01', 3: '2', 5: 'Al' });
    expect(changedFieldValues(boxes, before, before)).toEqual({});
    expect(changedFieldValues(boxes, before, { ...before, 2: '2026-02-01', 3: '', 7: ' ' })).toEqual({ 2: '2026-02-01T00:00:00', 3: null });
  });
  it('sends empty parts of an address, so an old postcode does not stay', () =>
    expect(addressRequest({ street: 'A', city: '', state: '', postalCode: '', country: '', latitude: null, longitude: null })).toEqual({ street: 'A', city: '', state: '', postalCode: '', country: '' }));
  it('says what is filled in', () => expect(saidIn(boxes, { 1: 'Repair', 4: 'true', 2: '2026-12-24' } as Values)).toEqual(['Repair', '24 Dec 2026', 'We have the keys']));
  it('keeps the pin out of an address nobody could find', () => expect(placeToAddress({ address: 'Barn 4', location: { lat: 0, lng: 0 }, isManualAddressOnly: true })).toMatchObject({ street: 'Barn 4', latitude: null }));
  it('uses first names, unless two have the same', () => expect(shortNames(workers, [1, 3, 9])).toBe('Robert and Sam Cole'));
  it('joins names', () => expect([namesOf([]), namesOf(['A']), namesOf(['A', 'B', 'C'])]).toEqual(['', 'A', 'A, B and C']));
});
