/**
 * Shared bits for the customer and client cards on job details: the types, how names, phone
 * numbers and emails are compared, and the "already on file?" check. Used by JobDetailsSection
 * and PartyCard so both behave the same way.
 */

export type PartyKind = 'customer' | 'client';
export type PartyAttr = 'name' | 'telephone' | 'mobile' | 'email';

/** The fields both a customer and a client have. */
export interface PartyRecord {
  id?: number;
  name?: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  archived?: boolean;
}

/** "  Dana   Smith " and "dana smith" compare as equal. */
export const normName = (v?: string) => (v || '').trim().replace(/\s+/g, ' ').toLowerCase();
/** "+44 7700 900123" and "07700900123" compare as equal. */
export const normPhone = (v?: string) => (v || '').replace(/\D/g, '').replace(/^44/, '0');
export const normEmail = (v?: string) => (v || '').trim().toLowerCase();

/** Finds an existing record with the same name, phone number or email. */
export const findExisting = (list: PartyRecord[], attr: PartyAttr, value: string): PartyRecord | undefined => {
  if (attr === 'name') {
    const v = normName(value);
    return v.length >= 2 ? list.find((p) => !p.archived && normName(p.name) === v) : undefined;
  }
  if (attr === 'email') {
    const v = normEmail(value);
    return v.includes('@') ? list.find((p) => !p.archived && normEmail(p.email) === v) : undefined;
  }
  const v = normPhone(value);
  return v.length >= 7
    ? list.find((p) => !p.archived && (normPhone(p.telephone) === v || normPhone(p.mobile) === v))
    : undefined;
};
