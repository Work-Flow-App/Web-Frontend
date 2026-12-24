import type { CompanyProfileResponse, CompanyProfileUpdateRequest } from '../../../../../services/api';
import { CompanyProfileResponseCurrencyEnum } from '../../../../../../workflow-api';
import { slugify } from '../../../../../utils/slugify';

/** Everything the company can fill in, as the boxes hold it: empty text when there's nothing. */
export interface Values {
  name: string;
  tagline: string;
  telephone: string;
  mobile: string;
  email: string;
  contactNumber: string;
  contactEmail: string;
  fax: string;
  bankName: string;
  accountName: string;
  accountNo: string;
  sortCode: string;
  vatNumber: string;
  currency: string;
  addressLine1: string;
  addressLine2: string;
  addressLine3: string;
  town: string;
  postcode: string;
  country: string;
  description: string;
  website: string;
}
export type FieldKey = keyof Values;
export type CardKey = 'reach' | 'pay' | 'visit' | 'web';

export interface Box {
  key: FieldKey;
  label: string;
  /** What the API accepts at most */
  max?: number;
  kind?: 'tel' | 'email' | 'url' | 'text' | 'long' | 'currency' | 'digits';
  /** Half the width, next to another one */
  half?: boolean;
  /** Only shown when asked for, or when it's already filled in */
  extra?: boolean;
}
export interface CardInfo {
  key: CardKey;
  name: string;
  /** Where the details end up */
  note: string;
  send: string;
  boxes: Box[];
}

export const CARDS: CardInfo[] = [
  {
    key: 'reach',
    name: 'Reach me',
    note: 'What customers use to find and call you',
    send: 'Send contact card',
    boxes: [
      { key: 'name', label: 'Company name', max: 150 },
      { key: 'tagline', label: 'One line about you', max: 255 },
      { key: 'telephone', label: 'Phone', max: 20, kind: 'tel', half: true },
      { key: 'mobile', label: 'Mobile', max: 20, kind: 'tel', half: true },
      { key: 'email', label: 'Email', max: 100, kind: 'email' },
      { key: 'contactNumber', label: 'Another number', max: 50, kind: 'tel', half: true, extra: true },
      { key: 'fax', label: 'Fax', max: 20, kind: 'tel', half: true, extra: true },
      { key: 'contactEmail', label: 'Another email', max: 100, kind: 'email', extra: true },
    ],
  },
  {
    key: 'pay',
    name: 'Pay me',
    note: 'Goes on every new invoice',
    send: 'Send bank details',
    boxes: [
      { key: 'bankName', label: 'Bank', max: 100, half: true },
      { key: 'accountName', label: 'Name on the account', max: 100, half: true },
      { key: 'accountNo', label: 'Account number', max: 50, kind: 'digits', half: true },
      { key: 'sortCode', label: 'Sort code', max: 20, kind: 'digits', half: true },
      { key: 'vatNumber', label: 'VAT number', max: 50, half: true },
      { key: 'currency', label: 'Currency', kind: 'currency', half: true },
    ],
  },
  {
    key: 'visit',
    name: 'Visit me',
    note: 'On your invoices, estimates and web page',
    send: 'Send address',
    boxes: [
      { key: 'addressLine1', label: 'Street and number', max: 255 },
      { key: 'addressLine2', label: 'Building or area', max: 255 },
      { key: 'addressLine3', label: 'One more line', max: 255, extra: true },
      { key: 'town', label: 'Town or city', max: 100, half: true },
      { key: 'postcode', label: 'Postcode', max: 20, half: true },
      { key: 'country', label: 'Country', max: 100 },
    ],
  },
  {
    key: 'web',
    name: 'Hire me',
    note: 'Your public page. Show your work and win more jobs',
    send: 'Send my page',
    boxes: [
      { key: 'description', label: 'What you do', kind: 'long' },
      { key: 'website', label: 'Your own website', max: 255, kind: 'url' },
    ],
  },
];
export const CURRENCIES = Object.values(CompanyProfileResponseCurrencyEnum);

export const valuesOf = (profile: CompanyProfileResponse): Values => ({
  name: profile.name || '',
  tagline: profile.tagline || '',
  telephone: profile.telephone || '',
  mobile: profile.mobile || '',
  email: profile.email || '',
  contactNumber: profile.contactNumber || '',
  contactEmail: profile.contactEmail || '',
  fax: profile.fax || '',
  bankName: profile.bankDetails?.bankName || '',
  accountName: profile.bankDetails?.accountName || '',
  accountNo: profile.bankDetails?.accountNo || '',
  sortCode: profile.bankDetails?.sortCode || '',
  vatNumber: profile.vatNumber || '',
  currency: profile.currency || '',
  addressLine1: profile.address?.addressLine1 || '',
  addressLine2: profile.address?.addressLine2 || '',
  addressLine3: profile.address?.addressLine3 || '',
  town: profile.address?.town || '',
  postcode: profile.address?.postcode || '',
  country: profile.address?.country || '',
  description: profile.description || '',
  website: profile.website || '',
});

/** People type "workfloow.app"; links need the start as well. */
const withStart = (website: string) => (website && !/^https?:\/\//i.test(website) ? `https://${website}` : website);

/** The API replaces the whole company, so everything is sent, not only what changed. */
export const requestOf = (values: Values): CompanyProfileUpdateRequest => {
  const said = (key: FieldKey) => values[key].trim() || undefined;
  return {
    name: values.name.trim(),
    tagline: said('tagline'),
    description: said('description'),
    website: withStart(values.website.trim()) || undefined,
    telephone: said('telephone'),
    mobile: said('mobile'),
    fax: said('fax'),
    email: said('email'),
    contactEmail: said('contactEmail'),
    contactNumber: said('contactNumber'),
    vatNumber: said('vatNumber'),
    currency: said('currency') as CompanyProfileUpdateRequest['currency'],
    address: { addressLine1: said('addressLine1'), addressLine2: said('addressLine2'), addressLine3: said('addressLine3'), town: said('town'), postcode: said('postcode'), country: said('country') },
    bankDetails: { bankName: said('bankName'), accountName: said('accountName'), accountNo: said('accountNo'), sortCode: said('sortCode') },
  };
};

export type Problems = Partial<Record<FieldKey, string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isLink = (website: string) => {
  try {
    return new URL(withStart(website)).hostname.includes('.');
  } catch {
    return false;
  }
};
export const problemsIn = (values: Values): Problems => {
  const problems: Problems = {};
  for (const { boxes } of CARDS)
    for (const { key, kind, max } of boxes) {
      const text = values[key].trim();
      if (key === 'name' && text.length < 2) problems.name = 'Needs at least 2 letters';
      else if (max && text.length > max) problems[key] = `Too long, ${max} at most`;
      else if (text && kind === 'email' && !EMAIL.test(text)) problems[key] = 'This isn’t an email address';
      else if (text && kind === 'url' && !isLink(text)) problems[key] = 'This isn’t a website address';
    }
  return problems;
};
/** The card a problem is on, so it can be opened */
export const cardOf = (key: FieldKey): CardKey => CARDS.find(({ boxes }) => boxes.some((box) => box.key === key))!.key;

// ── What the cards say ───────────────────────────────────────────────────────

/** The same choice as the estimate makes, and the only other one when both are empty */
export const phoneOf = (values: Values) => values.telephone || values.mobile || values.contactNumber;
export const emailOf = (values: Values) => values.email || values.contactEmail;
/** Not every country has sort codes, but nobody can pay without an account number */
export const canBePaid = (values: Values) => values.accountNo.trim() !== '';
export const sortCodeName = (currency: string) => (!currency || currency === 'GBP' ? 'Sort code' : 'Sort or bank code');
export const addressOf = (values: Values) =>
  [values.addressLine1, values.addressLine2, values.addressLine3, values.town, values.postcode, values.country].map((part) => part.trim()).filter(Boolean);

/** Groups of four are easier to read out. Anything with other signs in it is left as typed. */
export const inFours = (accountNo: string) => {
  const plain = accountNo.replace(/\s/g, '');
  return plain.length >= 8 && /^[A-Za-z0-9]+$/.test(plain) ? plain.replace(/(.{4})(?=.)/g, '$1 ') : accountNo.trim();
};
export const webPageLink = (origin: string, publicId?: string, name = '') => {
  if (!publicId) return '';
  const slug = slugify(name);
  return `${origin}/public/company/${publicId}${slug ? `/${slug}` : ''}`;
};

/** What a customer gets when a card is sent. Empty when there's nothing to send yet. */
export const messageOf = (card: CardKey, values: Values, link: string): string => {
  const name = values.name.trim();
  const lines = (...all: (string | false)[]) => all.filter(Boolean).join('\n');
  if (card === 'pay') {
    if (!canBePaid(values)) return '';
    return lines(
      `Pay ${name}:`,
      values.bankName && `Bank: ${values.bankName}`,
      values.accountName && `Name: ${values.accountName}`,
      `Account number: ${values.accountNo}`,
      values.sortCode && `${sortCodeName(values.currency)}: ${values.sortCode}`
    );
  }
  if (card === 'visit') {
    const address = addressOf(values).join(', ');
    return address && lines(`${name} is at ${address}`, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
  }
  if (card === 'web') return link && lines(`See the work and certificates of ${name}:`, link);
  const [phone, email] = [phoneOf(values), emailOf(values)];
  if (!phone && !email) return '';
  return lines(name, values.tagline, phone && `Call: ${phone}`, values.mobile && values.mobile !== phone && `Mobile: ${values.mobile}`, email && `Email: ${email}`, values.website && `Web: ${values.website}`);
};

/** A contact in the form phones understand when they scan it. */
export const vCardOf = (values: Values): string => {
  const clean = (text: string) => text.trim().replace(/[\\;,]/g, '\\$&').replace(/\s*\n\s*/g, ' ');
  const line = (kind: string, text: string) => (text.trim() ? [`${kind}:${clean(text)}`] : []);
  const [phone, email] = [phoneOf(values), emailOf(values)];
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${clean(values.name)};;;;`,
    ...line('FN', values.name),
    ...line('ORG', values.name),
    ...line('TEL', phone),
    ...(values.mobile !== phone ? line('TEL;TYPE=CELL', values.mobile) : []),
    ...line('EMAIL', email),
    ...line('URL', withStart(values.website.trim())),
    'END:VCARD',
  ].join('\r\n');
};
