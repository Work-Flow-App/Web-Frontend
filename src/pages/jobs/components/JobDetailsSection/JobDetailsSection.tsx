import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap/GoogleMap.types';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import {
  jobService,
  type ClientResponse,
  type CustomerResponse,
  type JobResponse,
  type JobTemplateFieldResponse,
  type JobTemplateResponse,
} from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { JobSiteMap } from '../JobOverview/JobSiteMap';
import { AddressPicker } from './AddressPicker';
import { JobFacts } from './JobFacts';
import { JobSummary } from './JobSummary';
import { PersonDetails, type PersonMode } from './PersonDetails';
import { addressOf, closeOnEscape, type DetailsStart, type PartyKind } from './party';
import { usePeople } from './usePeople';
import * as S from './JobDetailsSection.styles';

interface JobDetailsSectionProps {
  job: JobResponse;
  client: ClientResponse | null;
  customer: CustomerResponse | null;
  template: JobTemplateResponse | null;
  templateFields: JobTemplateFieldResponse[];
  /** What to open straight away, for someone who came here to add it */
  startWith?: DetailsStart;
  onOpenEquipment: () => void;
  onJobUpdate: (updatedJob: JobResponse) => void;
  onCustomerUpdate: (updatedCustomer: CustomerResponse) => void;
  onClientUpdate: (updatedClient: ClientResponse) => void;
}

/** Everything known about a job: where it is, who it's for, and the facts. Anything can be changed by tapping it. */
export const JobDetailsSection: React.FC<JobDetailsSectionProps> = ({
  job,
  client,
  customer,
  template,
  templateFields,
  startWith,
  onOpenEquipment,
  onJobUpdate,
  onCustomerUpdate,
  onClientUpdate,
}) => {
  const { showSuccess, showError } = useSnackbar();
  const people = usePeople({ job, onJobUpdate, onCustomerUpdate, onClientUpdate });

  const startMode = (kind: PartyKind): PersonMode => {
    if (startWith === kind) return 'find';
    // "Add contact" is about whoever you'd call: the customer, or the client without one
    return startWith === 'contact' && kind === (customer ? 'customer' : 'client') ? 'edit' : 'view';
  };
  const [modes, setModes] = useState<Record<PartyKind, PersonMode>>(() => ({ customer: startMode('customer'), client: startMode('client') }));
  const [movingJob, setMovingJob] = useState(startWith === 'address');
  const [savingAddress, setSavingAddress] = useState(false);

  // Lists for finding someone already on file (cached app-wide)
  const customers = useQuery({ ...queries.customers(), enabled: modes.customer === 'find', staleTime: 60_000 });
  const clients = useQuery({ ...queries.clients(), enabled: modes.client === 'find', staleTime: 60_000 });

  // ── Where ──
  const jobAddress = formatAddress(job.address);
  // Most jobs are at the customer's own address, so that's shown until the job has one
  const address = jobAddress || addressOf(customer);
  const [street, ...town] = address.split(',').map((part) => part.trim());
  const { latitude, longitude } = job.address ?? {};
  const position = latitude != null && longitude != null ? { lat: latitude, lng: longitude } : null;

  const saveJobAddress = async (place: PlaceDetails) => {
    if (!job.id) return;
    setSavingAddress(true);
    try {
      const res = await jobService.patchJob(job.id, {
        address: {
          street: place.streetLine || place.address || '',
          city: place.city || job.address?.city || '',
          state: place.state || job.address?.state || '',
          postalCode: place.postalCode || job.address?.postalCode || '',
          country: place.country || job.address?.country || '',
          additionalInfo: job.address?.additionalInfo,
          // Google couldn't place an address typed by hand; its {0,0} must never be saved as a real point
          latitude: place.isManualAddressOnly ? undefined : (place.location?.lat ?? job.address?.latitude),
          longitude: place.isManualAddressOnly ? undefined : (place.location?.lng ?? job.address?.longitude),
        },
      });
      onJobUpdate(res.data);
      showSuccess('Address saved');
      setMovingJob(false);
    } catch (err) {
      showError(extractErrorMessage(err, "Couldn't save the address. Try again."));
    } finally {
      setSavingAddress(false);
    }
  };

  // ── Equipment ──
  const { data: tools = [] } = useQuery({ ...queries.jobTools(job.id ?? 0), enabled: job.id !== undefined });
  const equipment = tools
    .filter((tool) => !tool.returnedAt)
    .map((tool) => tool.assetName || 'Unnamed')
    .join(', ');

  const templateName = template?.name || job.templateName;
  const person = (kind: PartyKind) => ({
    kind,
    people,
    mode: modes[kind],
    onMode: (mode: PersonMode) => setModes((all) => ({ ...all, [kind]: mode })),
  });

  return (
    <>
      {position && !movingJob && (
        <S.Map aria-hidden>
          <span className="pin">
            <PlaceOutlinedIcon fontSize="large" />
          </span>
          <span className="map">
            <JobSiteMap position={position} address={address} />
          </span>
        </S.Map>
      )}

      <S.Where $onMap={Boolean(position) && !movingJob}>
        {(!position || movingJob) && <S.JobNumber>Job {job.jobRef ?? job.id}</S.JobNumber>}
        {movingJob ? (
          <S.PickPlace onKeyDown={closeOnEscape(() => setMovingJob(false))}>
            <h2>Where is this job?</h2>
            <AddressPicker
              startText={address}
              startPosition={position ?? undefined}
              saving={savingAddress}
              onPick={saveJobAddress}
              onCancel={() => setMovingJob(false)}
            />
          </S.PickPlace>
        ) : address ? (
          <S.Place>
            <div>
              <h2>{street}</h2>
              {town.length > 0 && <p>{town.join(', ')}</p>}
              {!jobAddress && <p>The customer&apos;s address</p>}
            </div>
            <S.Acts>
              <S.BigLink
                $lime
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <NearMeOutlinedIcon />
                Directions
              </S.BigLink>
              <S.DarkRound onClick={() => setMovingJob(true)} aria-label="Change the job address" title="Change">
                <EditOutlinedIcon />
              </S.DarkRound>
            </S.Acts>
          </S.Place>
        ) : (
          <>
            <h2>Where is this job?</h2>
            <p>Add the address so your team gets directions.</p>
            <S.AskAddress onClick={() => setMovingJob(true)}>
              <PlaceOutlinedIcon />
              Find the address
            </S.AskAddress>
          </>
        )}
      </S.Where>

      <S.Body>
        <S.People>
          <PersonDetails {...person('customer')} person={customer} linked={Boolean(job.customerId)} candidates={customers.data ?? []} />
          <PersonDetails {...person('client')} person={client} linked={Boolean(job.clientId)} candidates={clients.data ?? []} />
        </S.People>

        {templateFields.length > 0 && (
          <JobFacts job={job} title={templateName || 'More details'} fields={templateFields} onJobUpdate={onJobUpdate} />
        )}

        <JobSummary
          job={job}
          templateName={templateName}
          equipment={equipment}
          onOpenEquipment={onOpenEquipment}
          onJobUpdate={onJobUpdate}
        />
      </S.Body>
    </>
  );
};
