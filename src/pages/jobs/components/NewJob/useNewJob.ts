import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useJsApiLoader } from '@react-google-maps/api';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import { useDashboardPreferences } from '../../../company/dashboardQueries';
import { jobService, type JobCreateRequest } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { formatAddress, geocodeAddress } from '../../../../utils/googleGeocoding';
import { boxesFrom } from '../../../templates/components/JobForm/boxes';
import {
  LINES,
  addressFromJob,
  clientParty,
  customerParty,
  problemsIn,
  saidIn,
  toFieldValues,
  valuesFromJob,
  withKnown,
  type JobAddress,
  type LineKey,
  type Party,
  type Values,
} from './newJob';
import { makeParties, type MadeParties } from './makeParties';

const byNewest = <T extends { createdAt?: string; archived?: boolean }>(all: T[] | undefined) =>
  (all ?? []).filter((one) => !one.archived).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));

/** Everything about the job that is being added. Nothing is saved before create(). */
export const useNewJob = (startTemplateId?: number) => {
  const client = useQueryClient();
  const [templatesQuery, customersQuery, clientsQuery, workersQuery, workflowsQuery] = useQueries({
    queries: [queries.jobTemplates(), queries.customers(), queries.clients(), queries.workers(), queries.workflows()],
  });
  const { primaryWorkflowId, isReady: preferencesReady } = useDashboardPreferences();
  const { isLoaded: mapsReady } = useJsApiLoader({ googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey, libraries: GOOGLE_MAPS_CONFIG.libraries });

  const [customer, setCustomer] = useState<Party | null>(null);
  const [payer, setPayer] = useState<Party | null>(null);
  const [pickedTemplateId, setPickedTemplateId] = useState(startTemplateId);
  const [place, setPlace] = useState<{ address: JobAddress; own: boolean } | null>(null);
  const [saveAddress, setSaveAddress] = useState(true);
  const [workerIds, setWorkerIds] = useState<number[]>([]);
  const [pickedWorkflowId, setPickedWorkflowId] = useState<number>();
  const [typed, setTyped] = useState<Values>({});
  const [copied, setCopied] = useState(false);
  const [askLast, setAskLast] = useState(true);
  const [open, setOpen] = useState<LineKey | null>('customer');
  const [creating, setCreating] = useState(false);
  const creatingRef = useRef(false);
  // Made on an earlier try that then failed, so trying again doesn't make them twice
  const madeRef = useRef<MadeParties>({});

  // The default one first
  const templates = useMemo(() => [...(templatesQuery.data ?? [])].sort((a, b) => Number(b.default ?? false) - Number(a.default ?? false)), [templatesQuery.data]);
  const workflows = useMemo(() => [...(workflowsQuery.data ?? [])].sort((a, b) => Number(b.id === primaryWorkflowId) - Number(a.id === primaryWorkflowId)), [workflowsQuery.data, primaryWorkflowId]);
  const workers = useMemo(() => (workersQuery.data ?? []).filter((worker) => worker.id != null && !worker.archived), [workersQuery.data]);
  const customers = useMemo(() => byNewest(customersQuery.data).map(customerParty), [customersQuery.data]);
  const clients = useMemo(() => byNewest(clientsQuery.data).map(clientParty), [clientsQuery.data]);

  // With only one job template there is nothing to choose
  const template = templates.find((one) => one.id === pickedTemplateId) ?? (templates.length === 1 ? templates[0] : undefined);
  // Every job must have one, and it can't be swapped later. So it's never picked for them, not even the default.
  const workflow = workflows.find((one) => one.id === pickedWorkflowId) ?? (workflows.length === 1 ? workflows[0] : undefined);

  const fieldsQuery = useQuery({ ...queries.jobTemplateFields(template?.id ?? 0), enabled: template?.id != null });
  const boxes = useMemo(() => (template ? boxesFrom(fieldsQuery.data ?? []) : []), [template, fieldsQuery.data]);
  const address = place?.address ?? null;
  const values = useMemo(() => withKnown(boxes, typed, customer ?? payer, address), [boxes, typed, customer, payer, address]);
  const problems = useMemo(() => problemsIn(boxes, values), [boxes, values]);
  const says = useMemo(() => saidIn(boxes, values), [boxes, values]);

  const lastQuery = useQuery({ ...queries.customerLastJob(customer?.id ?? 0, customer?.name ?? ''), enabled: customer?.id != null });
  const lastJob = customer?.id != null ? lastQuery.data : null;
  // Its job template may be gone by now
  const lastTemplate = templates.find((one) => one.id === lastJob?.templateId);
  const offerLast = Boolean(askLast && !copied && lastJob && lastTemplate && !workerIds.length && !Object.keys(typed).length && (pickedTemplateId === undefined || pickedTemplateId === lastTemplate.id));

  const boxesReady = template != null && fieldsQuery.isSuccess;
  const done: Record<LineKey, boolean> = {
    customer: Boolean(customer || payer),
    type: Boolean(template),
    workflow: Boolean(workflow),
    address: Boolean(address),
    workers: workerIds.length > 0,
    details: boxesReady && !problems.length && (says.length > 0 || !boxes.length),
  };
  const loading = templatesQuery.isLoading || customersQuery.isLoading || clientsQuery.isLoading || workersQuery.isLoading || workflowsQuery.isLoading || !preferencesReady;
  const failed = [templatesQuery, customersQuery, clientsQuery, workersQuery, workflowsQuery].some((query) => query.isError);
  const started = Boolean(customer || payer || place || workerIds.length || Object.keys(typed).length || pickedWorkflowId || (pickedTemplateId && pickedTemplateId !== startTemplateId));

  const retry = () => {
    [templatesQuery, customersQuery, clientsQuery, workersQuery, workflowsQuery].filter((query) => query.isError).forEach((query) => void query.refetch());
  };

  /** Opens the next line that is still empty. What was just answered isn't in `done` yet, so it's named. */
  const next = (...answered: LineKey[]) => {
    const after = LINES.findIndex((line) => line.key === answered[0]);
    const empty = LINES.filter((line) => !done[line.key] && !answered.includes(line.key));
    setOpen((empty.find((line) => LINES.indexOf(line) > after) ?? empty[0])?.key ?? null);
  };

  // An address without a place on the map gets one, for the picture here and for the Map page
  const unplaced = address && address.latitude == null ? address : null;
  useEffect(() => {
    if (!unplaced || !mapsReady) return;
    let current = true;
    void geocodeAddress(formatAddress(unplaced)).then((found) => {
      if (!current || !found) return;
      setPlace((now) => (now?.address === unplaced ? { ...now, address: { ...unplaced, latitude: found.location.lat, longitude: found.location.lng } } : now));
    });
    return () => {
      current = false;
    };
  }, [unplaced, mapsReady]);

  const putCustomer = (party: Party) => {
    setCustomer(party);
    setAskLast(true);
    setCopied(false);
    // Another customer's address must not stay behind. One that was typed here can.
    const keep = place && !place.own ? place : null;
    const theirs = party.address ? { address: party.address, own: true } : keep;
    setPlace(theirs);
    return theirs;
  };
  const pickCustomer = (party: Party) => {
    const theirs = putCustomer(party);
    // A new customer still gets asked for a phone number
    if (party.id == null) return;
    next('customer', ...(theirs ? (['address'] as const) : []));
  };

  const pickTemplate = (id?: number) => {
    if (id !== template?.id) setTyped({});
    setPickedTemplateId(id);
    next('type');
  };

  const pickWorkflow = (id?: number) => {
    setPickedWorkflowId(id);
    next('workflow');
  };

  const setAddress = (now: JobAddress | null, own = false) => {
    setPlace(now && { address: now, own });
    if (now) next('address');
  };

  const setValue = (id: number, value: string | JobAddress) => setTyped((all) => ({ ...all, [id]: value }));

  const copyLast = async () => {
    if (!lastJob || !lastTemplate?.id) return;
    const fields = boxesFrom(await client.fetchQuery(queries.jobTemplateFields(lastTemplate.id)));
    setPickedTemplateId(lastTemplate.id);
    setTyped(valuesFromJob(fields, lastJob));
    setWorkerIds((lastJob.assignedWorkerIds ?? []).filter((id) => workers.some((worker) => worker.id === id)));
    // It may be gone by now, or that job never had one. Then it's asked for.
    setPickedWorkflowId(workflows.find((one) => one.id === lastJob.workflowId)?.id);
    const paid = clients.find((one) => one.id === lastJob.clientId);
    if (paid) setPayer(paid);
    const where = addressFromJob(lastJob);
    if (where) setPlace({ address: where, own: true });
    setCopied(true);
    setOpen(null);
  };

  const ready = !loading && !failed && done.customer && done.workflow && boxesReady && !problems.length;

  /** Saves the job and gives back its number. Throws when that didn't work. */
  const create = useCallback(async () => {
    if (creatingRef.current || !ready || !template?.id || !workflow?.id) return undefined;
    creatingRef.current = true;
    setCreating(true);
    try {
      const { customerId, clientId } = await makeParties(madeRef.current, customer, payer, saveAddress ? address : null);
      const { latitude, longitude, ...words } = address ?? {};
      const request: JobCreateRequest = {
        templateId: template.id,
        fieldValues: toFieldValues(boxes, values),
        ...(customerId != null && { customerId }),
        ...(clientId != null && { clientId }),
        workflowId: workflow.id,
        ...(workerIds.length > 0 && { assignedWorkerIds: workerIds }),
        ...(address && {
          address: {
            ...Object.fromEntries(Object.entries(words).filter(([, text]) => text)),
            ...(latitude != null && longitude != null && { latitude, longitude }),
          },
        }),
      };
      return (await jobService.createJob(request)).data;
    } finally {
      creatingRef.current = false;
      setCreating(false);
    }
  }, [ready, template, customer, payer, saveAddress, address, boxes, values, workflow, workerIds]);

  return {
    saved: false,
    primaryWorkflowId,
    templates, customers, clients, workers, workflows,
    customer, payer, template, address, workerIds, workflow, boxes, boxesReady, boxesFailed: fieldsQuery.isError, values, problems, says, saveAddress,
    done, open, loading, failed, started, ready, creating, copied,
    lastJob, lastTemplate, offerLast,
    setOpen, next, retry, retryBoxes: () => void fieldsQuery.refetch(),
    pickCustomer, setCustomer, setPayer, pickTemplate, pickWorkflow, setAddress, setSaveAddress, setWorkerIds, setValue,
    copyLast, skipLast: () => setAskLast(false), create,
  };
};
export type NewJobState = ReturnType<typeof useNewJob>;
