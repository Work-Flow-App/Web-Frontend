/** Shared bits for the customer and client on a job. */

import type { KeyboardEvent } from 'react';
import type { ClientResponse, CustomerResponse } from '../../../../services/api';
import { formatAddress } from '../../../../utils/googleGeocoding';

export type PartyKind = 'customer' | 'client';

/** What someone opened the job details to add */
export type DetailsStart = PartyKind | 'contact' | 'address';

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

export const customerAddress = (address?: CustomerResponse['address']) => formatAddress({ ...address, state: address?.county });

export const addressOf = (person: CustomerResponse | ClientResponse | null): string =>
  typeof person?.address === 'string' ? person.address : customerAddress(person?.address);

/** Escape closes the form, not the whole panel */
export const closeOnEscape = (close: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return;
  event.stopPropagation();
  close();
};
