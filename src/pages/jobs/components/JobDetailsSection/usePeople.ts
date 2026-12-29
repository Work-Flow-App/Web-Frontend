import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import {
  companyClientService,
  customerService,
  jobService,
  type ClientResponse,
  type CustomerResponse,
  type JobResponse,
} from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import type { PartyKind, PartyRecord } from './party';

interface UsePeopleOptions {
  job: JobResponse;
  onJobUpdate: (job: JobResponse) => void;
  onCustomerUpdate: (customer: CustomerResponse) => void;
  onClientUpdate: (client: ClientResponse) => void;
}

export interface PersonChanges {
  name: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  /** A customer's address is stored in parts, a client's as one line */
  address?: CustomerResponse['address'] | string;
}

/** Linking, adding and changing the customer and client on a job. Each answers whether it worked. */
export function usePeople({ job, onJobUpdate, onCustomerUpdate, onClientUpdate }: UsePeopleOptions) {
  const { showSuccess, showError } = useSnackbar();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  // Someone just created whose link to the job failed. Kept so trying again only links
  // them, instead of creating a second copy.
  const createdRef = useRef<{ kind: PartyKind; record: CustomerResponse | ClientResponse } | null>(null);

  const show = (kind: PartyKind, record: CustomerResponse | ClientResponse) =>
    kind === 'customer' ? onCustomerUpdate(record as CustomerResponse) : onClientUpdate(record as ClientResponse);
  const refreshList = (kind: PartyKind) =>
    void queryClient.invalidateQueries({ queryKey: (kind === 'customer' ? queries.customers() : queries.clients()).queryKey });
  const link = async (kind: PartyKind, id: number) =>
    onJobUpdate((await jobService.patchJob(job.id!, kind === 'customer' ? { customerId: id } : { clientId: id })).data);

  const linkExisting = async (kind: PartyKind, person: PartyRecord): Promise<boolean> => {
    if (!job.id || !person.id) return false;
    setBusy(true);
    try {
      await link(kind, person.id);
    } catch (err) {
      showError(extractErrorMessage(err, `Couldn't add the ${kind}. Try again.`));
      setBusy(false);
      return false;
    }
    showSuccess(`${person.name || `The ${kind}`} is now the ${kind} on this job`);
    try {
      show(kind, (kind === 'customer' ? await customerService.getCustomerById(person.id) : await companyClientService.getClientById(person.id)).data);
    } catch {
      // The list has their name and contact details, which is enough to carry on
      show(kind, person as CustomerResponse | ClientResponse);
    } finally {
      setBusy(false);
    }
    return true;
  };

  const createAndLink = async (kind: PartyKind, name: string): Promise<boolean> => {
    if (!job.id || !name) return false;
    setBusy(true);
    const waiting = createdRef.current;
    let record = waiting?.kind === kind && waiting.record.name === name ? waiting.record : undefined;
    try {
      if (!record) {
        record = (kind === 'customer' ? await customerService.createCustomer({ name }) : await companyClientService.createClient({ name })).data;
        createdRef.current = { kind, record };
        refreshList(kind);
      }
      await link(kind, record.id!);
      createdRef.current = null;
      show(kind, record);
      showSuccess(`${name} added`);
      return true;
    } catch (err) {
      showError(
        extractErrorMessage(err, record ? `${name} was added, but not to this job. Try again.` : `Couldn't add the ${kind}. Try again.`)
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const savePerson = async (kind: PartyKind, id: number, changes: PersonChanges): Promise<boolean> => {
    setBusy(true);
    try {
      const { address, ...rest } = changes;
      show(
        kind,
        (kind === 'customer'
          ? await customerService.updateCustomer(id, { ...rest, address: address as CustomerResponse['address'] })
          : await companyClientService.updateClient(id, { ...rest, address: address as string })
        ).data
      );
      refreshList(kind);
      showSuccess('Saved');
      return true;
    } catch (err) {
      showError(extractErrorMessage(err, "Couldn't save the changes. Try again."));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, linkExisting, createAndLink, savePerson };
}

export type People = ReturnType<typeof usePeople>;
