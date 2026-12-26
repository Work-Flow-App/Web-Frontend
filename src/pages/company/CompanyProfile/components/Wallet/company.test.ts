import { describe, expect, it } from 'vitest';
import type { CompanyProfileResponse } from '../../../../../services/api';
import { CARDS, addressOf, cardOf, inFours, messageOf, phoneOf, problemsIn, requestOf, vCardOf, valuesOf, webPageLink } from './company';

const nothing = { name: 'Brightway Repairs', tagline: null, bankDetails: null, address: null, email: null } as unknown as CompanyProfileResponse;
const empty = valuesOf(nothing);
const full = {
  ...empty,
  telephone: '01704 960123',
  mobile: '07700 900456',
  email: 'hello@brightway.example',
  fax: '1',
  contactNumber: '2',
  bankName: 'Northern Bank',
  accountName: 'Brightway',
  accountNo: '12345678',
  sortCode: '00-00-00',
  currency: 'GBP',
  addressLine1: '6 Quarry Lane',
  town: 'Southport',
  postcode: 'PR9 0QT',
};

describe('company details', () => {
  it('copes with a company that has only a name', () => {
    expect(empty).toMatchObject({ name: 'Brightway Repairs', tagline: '', accountNo: '', town: '' });
    expect(problemsIn(empty)).toEqual({});
    expect(CARDS.map(({ key }) => messageOf(key, empty, ''))).toEqual(['', '', '', '']);
  });

  it('sends every box, because the API replaces the whole company', () => {
    const request = requestOf(full);
    expect(request).toMatchObject({ name: 'Brightway Repairs', fax: '1', contactNumber: '2', currency: 'GBP', address: { town: 'Southport' }, bankDetails: { accountNo: '12345678' } });
    expect(CARDS.flatMap(({ boxes }) => boxes).map(({ key }) => key).sort()).toEqual(Object.keys(empty).sort());
    expect(requestOf(empty).tagline).toBeUndefined();
  });

  it('puts https in front of a website', () => {
    expect(requestOf({ ...empty, website: 'brightway.example' }).website).toBe('https://brightway.example');
    expect(requestOf({ ...empty, website: 'http://a.uk' }).website).toBe('http://a.uk');
  });

  it('says what is wrong, and on which card', () => {
    const wrong = problemsIn({ ...empty, name: ' ', email: 'nope', website: 'not a site', telephone: '1'.repeat(21) });
    expect(Object.keys(wrong).sort()).toEqual(['email', 'name', 'telephone', 'website']);
    expect(cardOf('website')).toBe('web');
  });

  it('picks the phone number the estimate shows', () => {
    expect(phoneOf(full)).toBe('01704 960123');
    expect(phoneOf({ ...full, telephone: '' })).toBe('07700 900456');
  });

  it('groups account numbers of any country, but leaves other text alone', () => {
    expect(inFours('12345678')).toBe('1234 5678');
    expect(inFours('GB29 NWBK 6016 1331 9268 19')).toBe('GB29 NWBK 6016 1331 9268 19');
    expect(inFours('12-34')).toBe('12-34');
  });

  it('writes a message per card', () => {
    expect(messageOf('pay', full, '')).toBe('Pay Brightway Repairs:\nBank: Northern Bank\nName: Brightway\nAccount number: 12345678\nSort code: 00-00-00');
    expect(messageOf('visit', full, '')).toContain('6 Quarry Lane, Southport, PR9 0QT\nhttps://www.google.com/maps/');
    expect(messageOf('reach', full, '')).toContain('Call: 01704 960123\nMobile: 07700 900456');
    expect(messageOf('web', full, webPageLink('https://a.uk', 'x1', full.name))).toContain('https://a.uk/public/company/x1/brightway-repairs');
    expect(webPageLink('https://a.uk', undefined)).toBe('');
    expect(addressOf(full)).toEqual(['6 Quarry Lane', 'Southport', 'PR9 0QT']);
  });

  it('makes a contact a phone can read', () => {
    const card = vCardOf({ ...full, name: 'Smith, Sons; Co' });
    expect(card).toContain('FN:Smith\\, Sons\\; Co\r\n');
    expect(card).toContain('TEL:01704 960123\r\nTEL;TYPE=CELL:07700 900456');
    expect(vCardOf(empty)).not.toContain('TEL');
  });
});
