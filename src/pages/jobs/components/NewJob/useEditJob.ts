import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useJsApiLoader } from '@react-google-maps/api';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import { jobService, type JobUpdateRequest } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { formatAddress, geocodeAddress } from '../../../../utils/googleGeocoding';
import { boxesFrom } from '../../../templates/components/JobForm/boxes';
import { makeParties, type MadeParties } from './makeParties';
import {
  addressFromJob,
  addressRequest,
  changedBoxes,
  changedFieldValues,
  clientParty,
  customerParty,
  problemsIn,
  saidIn,
  valuesOfJob,
  type JobAddress,
  type JobInProgress,
  type LineKey,
  type Party,
  type Values,
} from './newJob';

/** What was changed on a job. Nothing is saved before save(), and only what changed is sent. */
export const useEditJob = (jobId: number) => {
  const jobQuery = useQuery({ ...queries.jobToEdit(jobId), enabled: jobId > 0 });
  const customersQuery = useQuery(queries.customers());
  const clientsQuery = useQuery(queries.clients());
  const templateId = jobQuery.data?.templateId;
  const fieldsQuery = useQuery({ ...queries.jobTemplateFields(templateId ?? 0), enabled: templateId != null });
  const { isLoaded: mapsReady } = useJsApiLoader({ googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey, libraries: GOOGLE_MAPS_CONFIG.libraries });
  const job = jobQuery.data;

  const [newCustomer, setCustomer] = useState<Party | null>(null);
  const [newPayer, setPayer] = useState<Party | null>(null);
  const [newAddress, setNewAddress] = useState<JobAddress | null>(null);
  const [saveAddress, setSaveAddress] = useState(true);
  const [typed, setTyped] = useState<Values>({});
  const [open, setOpen] = useState<LineKey | null>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const madeRef = useRef<MadeParties>({});

  const customers = useMemo(() => (customersQuery.data ?? []).filter((one) => !one.archived).map(customerParty), [customersQuery.data]);
  const clients = useMemo(() => (clientsQuery.data ?? []).filter((one) => !one.archived).map(clientParty), [clientsQuery.data]);
  const boxes = useMemo(() => boxesFrom(fieldsQuery.data ?? []), [fieldsQuery.data]);

  // What the job has now. Someone archived isn't in the list any more, but the job still knows the name.
  const was = useMemo(() => {
    const known = <T extends { id?: number }>(all: T[] | undefined, id?: number) => (all ?? []).find((one) => one.id === id);
    const customer = known(customersQuery.data, job?.customerId);
    const client = known(clientsQuery.data, job?.clientId);
    return {
      customer: customer ? customerParty(customer) : job?.customerId != null ? { id: job.customerId, name: job.customerName || 'No name' } : null,
      payer: client ? clientParty(client) : job?.clientId != null ? { id: job.clientId, name: job.clientName || 'No name' } : null,
      address: job ? addressFromJob(job) : null,
      values: job ? valuesOfJob(boxes, job) : {},
    };
  }, [job, customersQuery.data, clientsQuery.data, boxes]);

  const customer = newCustomer ?? was.customer;
  const payer = newPayer ?? was.payer;
  const address = newAddress ?? was.address;
  const values = useMemo(() => ({ ...was.values, ...typed }), [was.values, typed]);

  const customerChanged = newCustomer != null && (newCustomer.id == null || newCustomer.id !== was.customer?.id);
  const payerChanged = newPayer != null && (newPayer.id == null || newPayer.id !== was.payer?.id);
  const addressChanged = newAddress != null && formatAddress(newAddress) !== formatAddress(was.address);
  const boxesChanged = changedBoxes(boxes, was.values, values);
  const changed = [customerChanged && 'customer', payerChanged && 'client', addressChanged && 'address', ...boxesChanged.map((box) => box.label)].filter((name): name is string => Boolean(name));

  // Only what was changed here can be wrong. A box that became needed later must not stop someone fixing the address.
  const problems = problemsIn(boxes, values).filter((problem) => boxesChanged.some((box) => box.id === problem.box.id));

  // A new address without a place on the map gets one
  const unplaced = addressChanged && newAddress?.latitude == null ? newAddress : null;
  useEffect(() => {
    if (!unplaced || !mapsReady) return;
    let current = true;
    void geocodeAddress(formatAddress(unplaced)).then((found) => {
      if (!current || !found) return;
      setNewAddress((now) => (now === unplaced ? { ...unplaced, latitude: found.location.lat, longitude: found.location.lng } : now));
    });
    return () => {
      current = false;
    };
  }, [unplaced, mapsReady]);

  const undo = () => {
    setCustomer(null);
    setPayer(null);
    setNewAddress(null);
    setTyped({});
    setOpen(null);
  };

  /** Saves what changed. Throws when that didn't work. Gives back false when there was nothing to do. */
  const save = async () => {
    if (savingRef.current || !changed.length || problems.length) return false;
    savingRef.current = true;
    setSaving(true);
    try {
      const { customerId, clientId } = await makeParties(madeRef.current, customerChanged ? newCustomer : null, payerChanged ? newPayer : null, saveAddress ? address : null);
      const request: JobUpdateRequest = {
        ...(customerId != null && { customerId }),
        ...(clientId != null && { clientId }),
        ...(addressChanged && { address: addressRequest(newAddress) }),
        ...(boxesChanged.length > 0 && { fieldValues: changedFieldValues(boxes, was.values, values) }),
      };
      await jobService.patchJob(jobId, request);
      return true;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const lines: JobInProgress = {
    saved: true,
    customers,
    clients,
    customer,
    payer,
    address,
    saveAddress,
    template: job && { id: job.templateId, name: job.templateName },
    boxes,
    boxesReady: fieldsQuery.isSuccess,
    boxesFailed: fieldsQuery.isError,
    values,
    problems,
    pickCustomer: setCustomer,
    setCustomer,
    setPayer,
    setAddress: setNewAddress,
    setSaveAddress,
    setValue: (id, value) => setTyped((all) => ({ ...all, [id]: value })),
    setOpen,
    next: () => setOpen(null),
    retryBoxes: () => void fieldsQuery.refetch(),
  };

  return {
    job,
    lines,
    open,
    says: saidIn(boxes, values),
    changed,
    loading: jobQuery.isLoading || customersQuery.isLoading || clientsQuery.isLoading || fieldsQuery.isLoading,
    failed: jobQuery.isError || !(jobId > 0),
    retry: () => void jobQuery.refetch(),
    saving,
    undo,
    save,
  };
};
