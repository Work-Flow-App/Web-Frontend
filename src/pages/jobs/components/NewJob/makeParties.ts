import { companyClientService, customerService } from '../../../../services/api';
import type { JobAddress, Party } from './newJob';

/** Made on an earlier try that then failed, so trying again doesn't make them twice */
export interface MadeParties {
  customer?: { name: string; id?: number };
  payer?: { name: string; id?: number };
}

/** Adds the customer and client that are new, and gives back the ids of both. */
export const makeParties = async (made: MadeParties, customer: Party | null, payer: Party | null, customerAddress: JobAddress | null) => {
  let customerId = customer?.id;
  if (customer && customerId == null) {
    if (made.customer?.name !== customer.name) {
      const { data } = await customerService.createCustomer({
        name: customer.name,
        ...(customer.telephone && { telephone: customer.telephone }),
        ...(customer.email && { email: customer.email }),
        ...(customerAddress && {
          address: { street: customerAddress.street, city: customerAddress.city, county: customerAddress.state, postalCode: customerAddress.postalCode, country: customerAddress.country },
        }),
      });
      made.customer = { name: customer.name, id: data.id };
    }
    customerId = made.customer?.id;
  }
  let clientId = payer?.id;
  if (payer && clientId == null) {
    if (made.payer?.name !== payer.name) {
      const { data } = await companyClientService.createClient({ name: payer.name });
      made.payer = { name: payer.name, id: data.id };
    }
    clientId = made.payer?.id;
  }
  return { customerId, clientId };
};
