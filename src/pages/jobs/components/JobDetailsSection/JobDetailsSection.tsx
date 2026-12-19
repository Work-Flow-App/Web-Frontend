import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Button, OutlinedInput, IconButton, CircularProgress, Select, MenuItem } from '@mui/material';
import { alpha } from '@mui/material/styles';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import { CollapsibleGroup } from './CollapsibleGroup';
import { ExpandableValue } from './ExpandableValue';
import BusinessIcon from '@mui/icons-material/Business';
import PlaceIcon from '@mui/icons-material/Place';
import DescriptionIcon from '@mui/icons-material/Description';
import FlagIcon from '@mui/icons-material/Flag';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory2';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SyncIcon from '@mui/icons-material/Sync';
import LabelIcon from '@mui/icons-material/Label';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { JOB_STATUS_OPTIONS } from '../../../../enums';
import { customerService, assetService, jobService, companyClientService } from '../../../../services/api';
import type {
  JobResponse,
  JobUpdateRequest,
  ClientResponse,
  ClientUpdateRequest,
  CustomerResponse,
  CustomerUpdateRequest,
  JobTemplateResponse,
  JobTemplateFieldResponse,
  AssetResponse
} from '../../../../services/api';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../../components/UI/GlobalModal';
import { AssignAssetModal } from '../../../assets/components';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap/GoogleMap.types';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import { geocodeAddress, formatAddress } from '../../../../utils/googleGeocoding';
import { extractFieldValue } from '../../../../utils/fieldValueHelper';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import {
  isAddressField,
  parseAddressFieldValue,
  formatAddressFieldValue,
  rebuildFieldValuesForResend,
} from '../../../../utils/customAddressField';
import { isPhoneField } from '../../../../utils/customPhoneField';
import * as S from './JobDetailsSection.styles';
import { PartyCard } from './PartyCard';

interface JobDetailsSectionProps {
  job: JobResponse;
  client: ClientResponse | null;
  customer: CustomerResponse | null;
  template: JobTemplateResponse | null;
  templateFields: JobTemplateFieldResponse[];
  title: string;
  onJobUpdate?: (updatedJob: JobResponse) => void;
  onCustomerUpdate?: (updatedCustomer: CustomerResponse) => void;
  onClientUpdate?: (updatedClient: ClientResponse) => void;
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('default', { month: 'short' });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const formatStatus = (status?: string) => {
  if (!status) return '-';
  return status
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
};

const toDateInputValue = (value: string): string => {
  if (!value) return '';
  return value.split('T')[0];
};

// Row keys for the contact fields in each group, mapped to the record property they edit.
// The customer's address isn't here: it's structured and edited through the map picker.
const CUSTOMER_CONTACT_FIELDS: Record<string, 'telephone' | 'email' | 'mobile'> = {
  customerTelephone: 'telephone',
  customerEmail: 'email',
  customerMobile: 'mobile',
};
const CLIENT_CONTACT_FIELDS: Record<string, 'telephone' | 'email' | 'mobile' | 'address'> = {
  clientTelephone: 'telephone',
  clientEmail: 'email',
  clientMobile: 'mobile',
  clientAddress: 'address',
};

// ── Duplicate check: is the customer/client being added already on file? ──
type PartyKind = 'customer' | 'client';
type PartyAttr = 'name' | 'telephone' | 'mobile' | 'email';

const PARTY_FIELD: Record<string, { kind: PartyKind; attr: PartyAttr }> = {
  customerName: { kind: 'customer', attr: 'name' },
  customerTelephone: { kind: 'customer', attr: 'telephone' },
  customerMobile: { kind: 'customer', attr: 'mobile' },
  customerEmail: { kind: 'customer', attr: 'email' },
  clientName: { kind: 'client', attr: 'name' },
  clientTelephone: { kind: 'client', attr: 'telephone' },
  clientMobile: { kind: 'client', attr: 'mobile' },
  clientEmail: { kind: 'client', attr: 'email' },
};

const normName = (v?: string) => (v || '').trim().replace(/\s+/g, ' ').toLowerCase();
const normPhone = (v?: string) => (v || '').replace(/\D/g, '').replace(/^44/, '0');
const normEmail = (v?: string) => (v || '').trim().toLowerCase();

interface PartyRecord {
  id?: number;
  name?: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  archived?: boolean;
}

/** Finds an existing record with the same name, phone number or email. */
const findExisting = (list: PartyRecord[], attr: PartyAttr, value: string): PartyRecord | undefined => {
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

const ATTR_WORD: Record<PartyAttr, string> = { name: 'name', telephone: 'phone number', mobile: 'phone number', email: 'email' };

export const JobDetailsSection: React.FC<JobDetailsSectionProps> = ({
  job,
  client,
  customer,
  template,
  templateFields,
  title,
  onJobUpdate,
  onCustomerUpdate,
  onClientUpdate,
}) => {
  const { showSuccess, showError } = useSnackbar();
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();

  // Available assets for display mapping
  const [allAssets, setAllAssets] = useState<AssetResponse[]>([]);

  // Editing state for specific fields
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [savingField, setSavingField] = useState<string | null>(null);

  // Map editing state (shared between customer address and job site address)
  const [selectedMapAddress, setSelectedMapAddress] = useState<PlaceDetails | null>(null);
  const [mapCenter, setMapCenter] = useState(GOOGLE_MAPS_CONFIG.defaultCenter);
  const [mapZoom, setMapZoom] = useState(GOOGLE_MAPS_CONFIG.defaultZoom);

  // Was showing only customer.address.street (no city/postcode/country) — the
  // Address row never actually included the postcode for customers.
  const customerAddress = formatAddress({
    street: customer?.address?.street,
    city: customer?.address?.city,
    state: customer?.address?.county,
    postalCode: customer?.address?.postalCode,
    country: customer?.address?.country,
  });

  const templateDisplayName = template?.name || job.templateName;

  // Which card is showing the "change who's linked" search (null when none)
  const [changingParty, setChangingParty] = useState<PartyKind | null>(null);

  // Lists used to spot an existing customer/client while adding one (cached app-wide)
  const customersQuery = useQuery<PartyRecord[]>({
    queryKey: ['customers', 'all'],
    queryFn: async () => {
      const res = await customerService.getAllCustomers();
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: !(customer?.id || job.customerId) || changingParty === 'customer',
    staleTime: 60_000,
  });
  const clientsQuery = useQuery<PartyRecord[]>({
    queryKey: ['clients', 'all'],
    queryFn: async () => {
      const res = await companyClientService.getAllClients();
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: !(client?.id || job.clientId) || changingParty === 'client',
    staleTime: 60_000,
  });
  const [dupNudge, setDupNudge] = useState<string | null>(null);
  const [linkingExisting, setLinkingExisting] = useState(false);

  /** The existing record that matches what's being typed, only when adding (nothing linked yet). */
  const duplicateFor = (field: string, value: string): { kind: PartyKind; attr: PartyAttr; match: PartyRecord } | null => {
    const meta = PARTY_FIELD[field];
    if (!meta) return null;
    if (meta.kind === 'customer' ? customer?.id || job.customerId : client?.id || job.clientId) return null;
    const list = (meta.kind === 'customer' ? customersQuery.data : clientsQuery.data) ?? [];
    const match = findExisting(list, meta.attr, value);
    return match?.id ? { ...meta, match } : null;
  };

  const handleUseExisting = async (kind: PartyKind, id: number) => {
    if (!job.id) return;
    setLinkingExisting(true);
    try {
      const jobRes = await jobService.patchJob(job.id, kind === 'customer' ? { customerId: id } : { clientId: id });
      onJobUpdate?.(jobRes.data);
      if (kind === 'customer') onCustomerUpdate?.((await customerService.getCustomerById(id)).data);
      else onClientUpdate?.((await companyClientService.getClientById(id)).data);
      showSuccess(kind === 'customer' ? 'Existing customer linked to this job' : 'Existing client linked to this job');
      setEditingField(null);
      setDupNudge(null);
      setChangingParty(null);
    } catch (err) {
      showError(extractErrorMessage(err, `Couldn't link the ${kind}. Try again.`));
    } finally {
      setLinkingExisting(false);
    }
  };

  // A record created by "Add new" whose link to the job failed. Kept so a retry only
  // links it again instead of creating a second copy.
  const createdPartyRef = useRef<{ kind: PartyKind; name: string; record: CustomerResponse | ClientResponse } | null>(null);

  /** Creates a brand-new customer/client with just a name and links it to this job. */
  const handleCreateAndLink = async (kind: PartyKind, name: string) => {
    const cleanName = name.trim();
    if (!job.id || !cleanName) return;
    setLinkingExisting(true);
    let record: CustomerResponse | ClientResponse | undefined;
    const pending = createdPartyRef.current;
    if (pending && pending.kind === kind && pending.name === cleanName) record = pending.record;
    try {
      if (!record) {
        record =
          kind === 'customer'
            ? (await customerService.createCustomer({ name: cleanName })).data
            : (await companyClientService.createClient({ name: cleanName })).data;
        createdPartyRef.current = { kind, name: cleanName, record };
      }
      const createdId = record.id;
      if (createdId) {
        const patched = await jobService.patchJob(job.id, kind === 'customer' ? { customerId: createdId } : { clientId: createdId });
        onJobUpdate?.(patched.data);
      }
      createdPartyRef.current = null;
      if (kind === 'customer') onCustomerUpdate?.(record as CustomerResponse);
      else onClientUpdate?.(record as ClientResponse);
      showSuccess(`${cleanName} added as a new ${kind}`);
      setChangingParty(null);
    } catch (err) {
      showError(
        extractErrorMessage(
          err,
          record ? `Added the ${kind}, but couldn't link it to this job. Try again to link it.` : `Couldn't add the ${kind}. Try again.`
        )
      );
    } finally {
      setLinkingExisting(false);
    }
  };

  const handleAddressEditClick = async (target: 'address' | 'siteAddress') => {
    setEditingField(target);
    const source = target === 'address' ? customer?.address : job.address;
    const street = source?.street || '';
    setEditValue(street);

    if (street) {
      const structured = await geocodeAddress(street);
      if (structured) {
        setSelectedMapAddress({
          address: street,
          streetLine: structured.streetLine,
          location: structured.location,
          city: source?.city,
          state: target === 'address' ? customer?.address?.county : job.address?.state,
          postalCode: source?.postalCode,
          country: source?.country,
        });
        setMapCenter(structured.location);
        setMapZoom(15);
        return;
      }
    }

    setSelectedMapAddress(null);
    setMapCenter(GOOGLE_MAPS_CONFIG.defaultCenter);
    setMapZoom(GOOGLE_MAPS_CONFIG.defaultZoom);
  };

  const handleLocationSelect = (place: PlaceDetails) => {
    setEditValue(place.address);
    // Google couldn't geocode this address — place.location is a {0,0} placeholder, not a
    // real point. Don't drop a marker there or recenter the map on it (mirrors
    // CustomAddressField.tsx / LocationMapField.tsx). handleSaveAddress still gets the raw
    // `place` so it can apply the same guard to the lat/lng it persists.
    if (place.isManualAddressOnly) {
      setSelectedMapAddress(null);
    } else {
      setSelectedMapAddress(place);
      setMapCenter(place.location);
      setMapZoom(15);
    }
    handleSaveAddress(place);
  };

  const handleSaveAddress = async (place: PlaceDetails) => {
    const target = editingField as 'address' | 'siteAddress';
    setSavingField(target);
    try {
      if (target === 'address') {
        const addressObj = {
          // Prefer the parsed street line over the full formatted address —
          // `.address` includes city/postcode/country, and saving that into
          // "street" is what produced duplicated-looking addresses once city/
          // postcode/country were also stored and later joined back together.
          street: place.streetLine || place.address || '',
          city: place.city || customer?.address?.city || '',
          county: place.state || customer?.address?.county || '',
          postalCode: place.postalCode || customer?.address?.postalCode || '',
          country: place.country || customer?.address?.country || '',
        };
        if (customer?.id) {
          const updateReq: CustomerUpdateRequest = {
            name: customer.name || '',
            email: customer.email,
            telephone: customer.telephone,
            mobile: customer.mobile,
            address: addressObj,
          };
          const res = await customerService.updateCustomer(customer.id, updateReq);
          onCustomerUpdate?.(res.data);
        } else {
          const defaultName = `Customer for Job #${job.jobRef ?? job.id ?? ''}`;
          const createReq = {
            name: defaultName,
            address: addressObj,
          };
          const res = await customerService.createCustomer(createReq);
          const newCust = res.data;
          if (job.id && newCust.id) {
            // PATCH: only sets the one key given, unlike PUT which risks wiping
            // fieldValues/assetIds/etc. that this bare single-field body omits.
            const jobRes = await jobService.patchJob(job.id, { customerId: newCust.id });
            onJobUpdate?.(jobRes.data);
          }
          onCustomerUpdate?.(newCust);
        }
      } else if (target === 'siteAddress' && job.id) {
        const updateReq: JobUpdateRequest = {
          address: {
            street: place.streetLine || place.address || '',
            city: place.city || job.address?.city || '',
            state: place.state || job.address?.state || '',
            postalCode: place.postalCode || job.address?.postalCode || '',
            country: place.country || job.address?.country || '',
            additionalInfo: job.address?.additionalInfo,
            // Never persist the {0,0} manual-address placeholder as a real geocoded point.
            // AddressRequest's latitude/longitude are typed `number | undefined` (no null),
            // so `undefined` here (which JSON.stringify then omits entirely) is this
            // branch's equivalent of the `null` guard used elsewhere in this file where the
            // target slot is loosely typed.
            latitude: place.isManualAddressOnly ? undefined : place.location?.lat ?? job.address?.latitude,
            longitude: place.isManualAddressOnly ? undefined : place.location?.lng ?? job.address?.longitude,
          },
        };
        // PATCH: this body only ever carries `address`, unlike PUT which risks
        // wiping fieldValues/assetIds/etc. that it omits.
        const res = await jobService.patchJob(job.id, updateReq);
        onJobUpdate?.(res.data);
      }
      showSuccess('Updated address successfully');
      setEditingField(null);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to update address');
      console.error('[handleSaveAddress] Failed:', err);
      showError(msg);
    } finally {
      setSavingField(null);
    }
  };

  useEffect(() => {
    assetService
      .getAllAssetPages({ available: true })
      .then((res) => setAllAssets(res.data))
      .catch(() => setAllAssets([]));
  }, []);

  const handleEditClick = (field: string, currentValue: string) => {
    setEditingField(field);
    setEditValue(currentValue);
  };

  const handleCancelEdit = () => {
    setDupNudge(null);
    setEditingField(null);
    setEditValue('');
  };

  const handleSaveField = async (field: string, createAnyway = false) => {
    if (!createAnyway && duplicateFor(field, editValue)) {
      // Stop and ask: use the existing record or create a second one
      setDupNudge(field);
      return;
    }
    setDupNudge(null);
    setSavingField(field);
    try {
      if (field === 'customerName') {
        if (customer?.id) {
          const updateReq: CustomerUpdateRequest = {
            name: editValue,
            email: customer.email,
            telephone: customer.telephone,
            mobile: customer.mobile,
            address: customer.address,
          };
          const res = await customerService.updateCustomer(customer.id, updateReq);
          onCustomerUpdate?.(res.data);
        } else {
          const res = await customerService.createCustomer({ name: editValue });
          const newCust = res.data;
          if (job.id && newCust.id) {
            // PATCH: only sets the one key given, unlike PUT which risks wiping
            // fieldValues/assetIds/etc. that this bare single-field body omits.
            const jobRes = await jobService.patchJob(job.id, { customerId: newCust.id });
            onJobUpdate?.(jobRes.data);
          }
          onCustomerUpdate?.(newCust);
        }
      } else if (field === 'clientName') {
        if (client?.id) {
          const updateReq: ClientUpdateRequest = {
            name: editValue,
            email: client.email,
            telephone: client.telephone,
            mobile: client.mobile,
            address: client.address,
          };
          const res = await companyClientService.updateClient(client.id, updateReq);
          onClientUpdate?.(res.data);
        } else {
          const res = await companyClientService.createClient({ name: editValue });
          const newClient = res.data;
          if (job.id && newClient.id) {
            // PATCH: only sets the one key given, unlike PUT which risks wiping
            // fieldValues/assetIds/etc. that this bare single-field body omits.
            const jobRes = await jobService.patchJob(job.id, { clientId: newClient.id });
            onJobUpdate?.(jobRes.data);
          }
          onClientUpdate?.(newClient);
        }
      } else if (field in CUSTOMER_CONTACT_FIELDS) {
        const key = CUSTOMER_CONTACT_FIELDS[field];
        if (customer?.id) {
          const updateReq: CustomerUpdateRequest = {
            name: customer.name || '',
            email: customer.email,
            telephone: customer.telephone,
            mobile: customer.mobile,
            address: customer.address,
            [key]: editValue,
          };
          const res = await customerService.updateCustomer(customer.id, updateReq);
          onCustomerUpdate?.(res.data);
        } else {
          const res = await customerService.createCustomer({
            name: `Customer for Job #${job.jobRef ?? job.id ?? ''}`,
            [key]: editValue,
          });
          const newCust = res.data;
          if (job.id && newCust.id) {
            // PATCH: only sets the one key given, unlike PUT which risks wiping
            // fieldValues/assetIds/etc. that this bare single-field body omits.
            const jobRes = await jobService.patchJob(job.id, { customerId: newCust.id });
            onJobUpdate?.(jobRes.data);
          }
          onCustomerUpdate?.(newCust);
        }
      } else if (field in CLIENT_CONTACT_FIELDS) {
        const key = CLIENT_CONTACT_FIELDS[field];
        if (client?.id) {
          const updateReq: ClientUpdateRequest = {
            name: client.name || '',
            email: client.email,
            telephone: client.telephone,
            mobile: client.mobile,
            address: client.address,
            [key]: editValue,
          };
          const res = await companyClientService.updateClient(client.id, updateReq);
          onClientUpdate?.(res.data);
        } else {
          const res = await companyClientService.createClient({
            name: `Client for Job #${job.jobRef ?? job.id ?? ''}`,
            [key]: editValue,
          });
          const newClient = res.data;
          if (job.id && newClient.id) {
            // PATCH: only sets the one key given, unlike PUT which risks wiping
            // fieldValues/assetIds/etc. that this bare single-field body omits.
            const jobRes = await jobService.patchJob(job.id, { clientId: newClient.id });
            onJobUpdate?.(jobRes.data);
          }
          onClientUpdate?.(newClient);
        }
      } else if (field === 'status' && job.id) {
        const updateReq: JobUpdateRequest = { status: editValue as JobUpdateRequest['status'] };
        // PATCH: this body only ever carries `status`, unlike PUT which risks
        // wiping fieldValues/assetIds/etc. that it omits.
        const res = await jobService.patchJob(job.id, updateReq);
        onJobUpdate?.(res.data);
      }
      showSuccess('Updated successfully');
      setEditingField(null);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to update');
      console.error('[handleSaveField] Failed:', err);
      showError(msg);
    } finally {
      setSavingField(null);
    }
  };

  const getAssetName = (id: number): string => {
    const asset = allAssets.find((a) => a.id === id);
    return asset?.name || `Asset #${id}`;
  };

  const assetNames = job.assetIds?.map(getAssetName).join(', ');

  const handleAssignAsset = () => {
    if (!job.id) return;
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.MEDIUM,
      fieldName: 'assignAsset',
      children: (
        <AssignAssetModal
          jobId={job.id}
          onSuccess={() => {
            resetGlobalModalOuterProps();
            // Trigger a refresh of the job details to show the new asset
            jobService.getJobById(job.id!).then((res) => onJobUpdate?.(res.data));
          }}
        />
      ),
    });
  };

  const handleReturnAsset = async () => {
    if (!job.id) return;
    try {
      const res = await assetService.getJobAssignments(job.id, true);
      const assignments = Array.isArray(res.data) ? res.data : [];
      if (assignments.length > 0) {
        setGlobalModalOuterProps({
          isOpen: true,
          size: ModalSizes.SMALL,
          fieldName: 'returnAsset',
          children: (
            <ConfirmationModal
              title="Return Asset"
              message="Are you sure you want to return the assigned asset(s)?"
              confirmButtonText="Return Asset"
              cancelButtonText="Cancel"
              onConfirm={async () => {
                try {
                  for (const assignment of assignments) {
                    if (assignment.assignmentId) {
                      await assetService.returnAsset({
                        assignmentId: assignment.assignmentId,
                        notes: 'Returned from job details',
                      });
                    }
                  }
                  showSuccess('Asset(s) returned successfully');
                  resetGlobalModalOuterProps();
                  jobService.getJobById(job.id!).then((res) => onJobUpdate?.(res.data));
                } catch {
                  showError('Failed to return asset');
                  resetGlobalModalOuterProps();
                }
              }}
              onCancel={resetGlobalModalOuterProps}
            />
          ),
        });
      } else {
        showError('No active assignments found to return');
      }
    } catch {
      showError('Failed to fetch assignments');
    }
  };

  const renderEditableRow = (
    icon: React.ReactNode,
    label: string,
    fieldKey: string,
    value?: string | null,
    allowEdit: boolean = true
  ) => {
    const isEditing = editingField === fieldKey;
    const isSaving = savingField === fieldKey;
    const displayValue = value || '';
    const notSet = !value;
    const isMapAddressField = fieldKey === 'siteAddress' || fieldKey === 'address';

    if (isMapAddressField) {
      return (
        <S.FieldRow>
          <S.FieldIconContainer>{icon}</S.FieldIconContainer>
          <S.FieldLabel>{label}</S.FieldLabel>
          <S.FieldValue $notSet={notSet}>{notSet ? 'Not added' : displayValue}</S.FieldValue>
          {allowEdit && (
            <S.FieldAction>
              <S.ActionButton
                variant="text"
                onClick={() =>
                  isEditing ? handleCancelEdit() : handleAddressEditClick(fieldKey as 'address' | 'siteAddress')
                }
              >
                {isEditing ? 'Cancel' : notSet ? 'Add' : 'Edit'}
              </S.ActionButton>
            </S.FieldAction>
          )}
        </S.FieldRow>
      );
    }

    const dup = isEditing ? duplicateFor(fieldKey, editValue) : null;
    const isPhone = /Telephone$|Mobile$/.test(fieldKey);
    const isEmail = /Email$/.test(fieldKey);
    const linkHref = notSet ? undefined : isPhone ? `tel:${displayValue.replace(/\s/g, '')}` : isEmail ? `mailto:${displayValue}` : undefined;

    return (
      <>
      <S.FieldRow>
        <S.FieldIconContainer>{icon}</S.FieldIconContainer>
        <S.FieldLabel>{label}</S.FieldLabel>

        {isEditing ? (
          <S.InlineEditContainer className="edit-box">
            <OutlinedInput
              size="small"
              value={editValue}
              onChange={(e) => {
                setEditValue(e.target.value);
                setDupNudge(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveField(fieldKey);
                if (e.key === 'Escape') handleCancelEdit();
              }}
              disabled={isSaving}
              autoFocus
              sx={{ flex: 1, minHeight: '2.5rem', fontSize: '1rem' }}
            />
            {isSaving ? (
              <CircularProgress size={16} sx={{ ml: 1 }} />
            ) : (
              <Box className="edit-actions">
                <S.ActionButton variant="text" onClick={handleCancelEdit}>
                  Cancel
                </S.ActionButton>
                <S.ActionButton variant="contained" disableElevation onClick={() => handleSaveField(fieldKey)}>
                  Save
                </S.ActionButton>
              </Box>
            )}
          </S.InlineEditContainer>
        ) : (
          <>
            <S.FieldValue $notSet={notSet}>
              {linkHref ? (
                <Box
                  component="a"
                  href={linkHref}
                  title={isPhone ? 'Call' : 'Send email'}
                  sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline', textUnderlineOffset: '3px' } }}
                >
                  {displayValue}
                </Box>
              ) : notSet ? 'Not added' : displayValue}
            </S.FieldValue>
            {allowEdit && (
              <S.FieldAction>
                <S.ActionButton
                  variant="text"
                  onClick={() => handleEditClick(fieldKey, displayValue)}
                >
                  {notSet ? 'Add' : 'Edit'}
                </S.ActionButton>
              </S.FieldAction>
            )}
          </>
        )}
      </S.FieldRow>

      {dup && (
        <Box
          role="status"
          sx={{
            mx: 2.5,
            mb: 1,
            p: 1.5,
            borderRadius: '12px',
            border: '1px solid',
            borderColor: dupNudge === fieldKey ? 'warning.main' : 'divider',
            bgcolor: dupNudge === fieldKey ? 'rgba(245,158,11,0.08)' : 'rgba(119,226,13,0.08)',
            display: 'flex',
            gap: 1.25,
            alignItems: 'flex-start',
            transition: 'border-color 0.2s, background-color 0.2s',
          }}
        >
          <InfoOutlinedIcon sx={{ fontSize: 20, mt: '1px', color: dupNudge === fieldKey ? 'warning.dark' : 'success.dark' }} />
          <Box sx={{ flex: 1, minWidth: 0, fontSize: 14 }}>
            <Box sx={{ fontWeight: 700 }}>
              {dup.match.name || `This ${dup.kind}`} already exists as a {dup.kind}
            </Box>
            <Box sx={{ color: 'text.secondary', fontSize: 13 }}>
              {dup.attr === 'name'
                ? [dup.match.telephone || dup.match.mobile, dup.match.email].filter(Boolean).join(', ') || `Same name as an existing ${dup.kind}.`
                : `Same ${ATTR_WORD[dup.attr]} as this ${dup.kind}.`}
              {dupNudge === fieldKey && ' Choose one to continue.'}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
              <Button
                size="small"
                variant="contained"
                disabled={linkingExisting}
                onClick={() => handleUseExisting(dup.kind, dup.match.id!)}
              >
                {linkingExisting ? 'Linking…' : `Use existing ${dup.kind}`}
              </Button>
              <Button size="small" variant="outlined" disabled={linkingExisting} onClick={() => handleSaveField(fieldKey, true)}>
                Create a new one anyway
              </Button>
            </Box>
          </Box>
        </Box>
      )}
      </>
    );
  };

  // ── Template custom fields ──
  const sortedTemplateFields = [...templateFields].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));

  const getRawFieldValue = (fieldId: number): string => {
    if (!job.fieldValues) return '';
    // Look up by numeric id string first, then fallback to other keys
    const fieldValue = job.fieldValues[String(fieldId)];
    if (fieldValue === undefined || fieldValue === null) return '';
    return extractFieldValue(fieldValue);
  };

  const getDisplayFieldValue = (field: JobTemplateFieldResponse): string => {
    if (isAddressField(field)) {
      return formatAddressFieldValue(job.fieldValues?.[String(field.id)]);
    }
    const raw = getRawFieldValue(field.id!);
    if (!raw) return '';
    if (field.jobFieldType === 'DATE') return formatDate(raw);
    if (field.jobFieldType === 'BOOLEAN') return raw === 'true' ? 'Yes' : 'No';
    return raw;
  };

  const renderCustomFieldRow = (field: JobTemplateFieldResponse) => {
    const fieldKey = `customField:${field.id}`;
    const isEditing = editingField === fieldKey;
    const isSaving = savingField === fieldKey;
    const rawValue = getRawFieldValue(field.id!);
    const displayValue = getDisplayFieldValue(field);
    const notSet = !rawValue;
    const label = `${field.required ? '* ' : ''}${field.label || field.name || ''}`;

    if (isAddressField(field)) {
      const handleCustomAddressEditClick = () => {
        setEditingField(fieldKey);
        const parsed = parseAddressFieldValue(job.fieldValues?.[String(field.id)]);
        // Only build a marker when the saved value has real coordinates. Falling back to
        // GOOGLE_MAPS_CONFIG.defaultCenter here would draw a marker at a fabricated
        // location for any address saved without coordinates — mirrors
        // CustomAddressField.tsx's toPlaceDetails helper, which returns null (no marker)
        // in that same situation instead of a fake default-center pin.
        if (parsed && parsed.latitude != null && parsed.longitude != null) {
          const location = { lat: parsed.latitude, lng: parsed.longitude };
          setSelectedMapAddress({
            address: displayValue,
            streetLine: parsed.street,
            city: parsed.city,
            state: parsed.state,
            postalCode: parsed.postalCode,
            country: parsed.country,
            location,
          });
          setMapCenter(location);
          setMapZoom(15);
          return;
        }
        setSelectedMapAddress(null);
        setMapCenter(GOOGLE_MAPS_CONFIG.defaultCenter);
        setMapZoom(GOOGLE_MAPS_CONFIG.defaultZoom);
      };

      const handleCustomAddressSelect = async (place: PlaceDetails) => {
        if (!job.id || field.id === undefined) return;
        // Google couldn't geocode this address — place.location is a {0,0} placeholder,
        // not a real point. Don't drop a marker there (mirrors handleLocationSelect above /
        // CustomAddressField.tsx), and persist null instead of the fake point below.
        if (place.isManualAddressOnly) {
          setSelectedMapAddress(null);
        } else {
          setSelectedMapAddress(place);
        }
        setSavingField(fieldKey);
        try {
          const addressValue = {
            street: place.streetLine || place.address || '',
            city: place.city || '',
            state: place.state || '',
            postalCode: place.postalCode || '',
            country: place.country || '',
            latitude: place.isManualAddressOnly ? null : place.location?.lat ?? null,
            longitude: place.isManualAddressOnly ? null : place.location?.lng ?? null,
          };
          // PATCH merges fieldValues by key on the backend — send only this one
          // field instead of rebuilding and resending the job's whole fieldValues
          // map (rebuildFieldValuesForResend exists for the PUT-based paths that
          // still need it; this save no longer does).
          const res = await jobService.patchJob(job.id, { fieldValues: { [String(field.id)]: addressValue } });
          onJobUpdate?.(res.data);
          showSuccess('Updated successfully');
          setEditingField(null);
        } catch (err) {
          const msg = extractErrorMessage(err, 'Failed to update');
          console.error('[handleCustomAddressSelect] Failed:', err);
          showError(msg);
        } finally {
          setSavingField(null);
        }
      };

      return (
        <React.Fragment key={fieldKey}>
          <S.FieldRow>
            <S.FieldIconContainer><LabelIcon /></S.FieldIconContainer>
            <S.FieldLabel>{label}</S.FieldLabel>
            <S.FieldValue $notSet={notSet}>{notSet ? 'Not added' : displayValue}</S.FieldValue>
            <S.FieldAction>
              <S.ActionButton
                variant="text"
                onClick={() => (isEditing ? handleCancelEdit() : handleCustomAddressEditClick())}
              >
                {isEditing ? 'Cancel' : notSet ? 'Add' : 'Edit'}
              </S.ActionButton>
            </S.FieldAction>
          </S.FieldRow>
          {isEditing && (
            <S.MapEditWrapper>
              <S.StyledGoogleMap
                height="15rem"
                center={mapCenter}
                zoom={mapZoom}
                markers={selectedMapAddress ? [selectedMapAddress] : []}
                selectedLocation={selectedMapAddress}
                onLocationSelect={handleCustomAddressSelect}
                confirmBeforeSelect
                showSearchBox
                searchInitialValue={displayValue || undefined}
              />
              {isSaving && <CircularProgress size={16} />}
            </S.MapEditWrapper>
          )}
        </React.Fragment>
      );
    }

    const handleFieldEditClick = () => {
      setEditingField(fieldKey);
      setEditValue(field.jobFieldType === 'DATE' ? toDateInputValue(rawValue) : rawValue);
    };

    const handleFieldSave = async () => {
      setSavingField(fieldKey);
      try {
        if (job.id && field.id !== undefined) {
          let res;
          if (editValue === '') {
            // Clearing a value still needs the full-map PUT path: PATCH merges
            // whatever keys it's given, but has no way to signal "remove this
            // key" the way replacing the whole map with it already `delete`d
            // does. Preserve any OTHER address-type field as its real structured
            // object instead of flattening it to a string (see
            // rebuildFieldValuesForResend's doc comment for why that matters).
            const updatedFieldValues = rebuildFieldValuesForResend(job.fieldValues, templateFields);
            delete updatedFieldValues[String(field.id)];
            res = await jobService.updateJob(job.id, { fieldValues: updatedFieldValues });
          } else {
            // PATCH merges fieldValues by key on the backend — send only this one
            // field instead of resending the whole map.
            res = await jobService.patchJob(job.id, { fieldValues: { [String(field.id)]: editValue } });
          }
          onJobUpdate?.(res.data);
        }
        showSuccess('Updated successfully');
        setEditingField(null);
      } catch (err) {
        const msg = extractErrorMessage(err, 'Failed to update');
        console.error('[handleFieldSave] Failed:', err);
        showError(msg);
      } finally {
        setSavingField(null);
      }
    };

    const renderInput = () => {
      if (field.jobFieldType === 'BOOLEAN') {
        return (
          <Select
            size="small"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            disabled={isSaving}
            autoFocus
            sx={{ flex: 1, minHeight: '2.5rem', fontSize: '1rem' }}
          >
            <MenuItem value="true">Yes</MenuItem>
            <MenuItem value="false">No</MenuItem>
          </Select>
        );
      }
      if (field.jobFieldType === 'DROPDOWN' && field.options) {
        return (
          <Select
            size="small"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            disabled={isSaving}
            autoFocus
            sx={{ flex: 1, height: '2rem', fontSize: '0.875rem' }}
          >
            {field.options.split(',').map((opt) => (
              <MenuItem key={opt.trim()} value={opt.trim()}>{opt.trim()}</MenuItem>
            ))}
          </Select>
        );
      }
      // NUMBER fields use type="text" rather than the native type="number": a numeric
      // input silently strips leading zeros as you type (e.g. phone numbers like
      // "07598655422" lose the leading 0), since it treats the value as a real number.
      const isNumberField = field.jobFieldType === 'NUMBER';
      const isPhone = isPhoneField(field);
      const isFreeText = !isNumberField && !isPhone && field.jobFieldType !== 'DATE';
      return (
        <OutlinedInput
          size="small"
          type={field.jobFieldType === 'DATE' ? 'date' : isPhone ? 'tel' : 'text'}
          inputProps={
            isNumberField
              ? { inputMode: 'numeric', pattern: '[0-9.\\-]*' }
              : isPhone
                ? { inputMode: 'tel' }
                : undefined
          }
          value={editValue}
          onChange={(e) => {
            const next = isNumberField ? e.target.value.replace(/[^0-9.-]/g, '') : e.target.value;
            setEditValue(next);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') handleCancelEdit();
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleFieldSave();
          }}
          multiline={isFreeText}
          minRows={isFreeText ? 2 : undefined}
          maxRows={isFreeText ? 8 : undefined}
          disabled={isSaving}
          autoFocus
          sx={{ flex: 1, fontSize: '1rem', ...(isFreeText ? {} : { minHeight: '2.5rem' }) }}
        />
      );
    };

    return (
      <S.FieldRow key={fieldKey}>
        <S.FieldIconContainer><LabelIcon /></S.FieldIconContainer>
        <S.FieldLabel>{label}</S.FieldLabel>

        {isEditing ? (
          <S.InlineEditContainer className="edit-box">
            {renderInput()}
            {isSaving ? (
              <CircularProgress size={16} sx={{ ml: 1 }} />
            ) : (
              <Box className="edit-actions">
                <S.ActionButton variant="text" onClick={handleCancelEdit}>
                  Cancel
                </S.ActionButton>
                <S.ActionButton variant="contained" disableElevation onClick={handleFieldSave}>
                  Save
                </S.ActionButton>
              </Box>
            )}
          </S.InlineEditContainer>
        ) : (
          <>
            {notSet ? (
              <S.FieldValue $notSet>Not added</S.FieldValue>
            ) : (
              <ExpandableValue value={String(displayValue)} />
            )}
            <S.FieldAction>
              <S.ActionButton variant="text" onClick={handleFieldEditClick}>
                {notSet ? 'Add' : 'Edit'}
              </S.ActionButton>
            </S.FieldAction>
          </>
        )}
      </S.FieldRow>
    );
  };

  return (
    <S.SectionContainer>
      <S.SectionHeader>
        <S.SectionTitle>{title}</S.SectionTitle>
      </S.SectionHeader>

      {(!(customer?.id || job.customerId) || !(client?.id || job.clientId)) && (
        <Box
          role="status"
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.25,
            mx: 2,
            mt: 1.5,
            mb: 0.5,
            p: '9px 12px',
            borderRadius: '12px',
            backgroundColor: alpha('#F59E0B', theme.palette.mode === 'dark' ? 0.14 : 0.1),
            border: `1px solid ${alpha('#F59E0B', theme.palette.mode === 'dark' ? 0.35 : 0.45)}`,
          })}
        >
          <InfoOutlinedIcon sx={{ fontSize: 20, mt: '1px', flexShrink: 0, color: theme => (theme.palette.mode === 'dark' ? '#FBBF24' : '#B45309') }} />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3, color: 'text.primary' }}>
              {!(customer?.id || job.customerId) && !(client?.id || job.clientId)
                ? 'No customer or client linked yet'
                : !(customer?.id || job.customerId)
                  ? 'No customer linked yet'
                  : 'No client linked yet'}
            </Box>
            <Box sx={{ mt: 0.25, fontSize: 12, lineHeight: 1.4, color: 'text.secondary' }}>
              Already on file? Search below to avoid a duplicate, or add a new one.
            </Box>
          </Box>
        </Box>
      )}

      {((job.customerId && !customer?.id) || (job.clientId && !client?.id)) && (
        <Box
          role="alert"
          sx={{ mx: 2, mt: 1.5, mb: 0.5, p: '10px 14px', borderRadius: '12px', fontSize: 13, color: 'error.main', border: '1px solid', borderColor: 'error.main' }}
        >
          {job.customerId && !customer?.id && job.clientId && !client?.id
            ? "Couldn't load the customer and client details. Refresh the page to try again."
            : job.customerId && !customer?.id
              ? "Couldn't load the customer details. Refresh the page to try again."
              : "Couldn't load the client details. Refresh the page to try again."}
        </Box>
      )}

      <S.FieldsList>
        <S.GroupHeader>
          <S.GroupTitle>
            <PersonIcon />
            Customer
          </S.GroupTitle>
        </S.GroupHeader>
        <Box sx={{ px: 2, pb: 1.5 }}>
          <PartyCard
            kind="customer"
            record={customer}
            addressText={customerAddress}
            keys={{
              name: 'customerName',
              telephone: 'customerTelephone',
              mobile: 'customerMobile',
              email: 'customerEmail',
              address: 'address',
            }}
            addressOnMap
            editingField={editingField}
            editValue={editValue}
            savingField={savingField}
            candidates={customersQuery.data ?? []}
            busy={linkingExisting}
            changing={changingParty === 'customer'}
            onChangingChange={(v) => setChangingParty(v ? 'customer' : null)}
            onEditValueChange={setEditValue}
            onStartEdit={(field, current) =>
              field === 'address' ? handleAddressEditClick('address') : handleEditClick(field, current)
            }
            onCancelEdit={handleCancelEdit}
            onSave={(field) => handleSaveField(field)}
            onUseExisting={(id) => handleUseExisting('customer', id)}
            onCreateNew={(name) => handleCreateAndLink('customer', name)}
          />
        </Box>

        {/* Customer address is structured, so it's picked on the map. If no customer is linked yet,
            confirming a pick creates one and links it to this job. */}
        {editingField === 'address' && (
          <S.MapEditWrapper>
            <S.StyledGoogleMap
              height="15rem"
              center={mapCenter}
              zoom={mapZoom}
              markers={selectedMapAddress ? [selectedMapAddress] : []}
              selectedLocation={selectedMapAddress}
              onLocationSelect={handleLocationSelect}
              confirmBeforeSelect
              showSearchBox={true}
              searchInitialValue={customer?.address?.street || undefined}
            />
            {savingField === 'address' && <CircularProgress size={16} />}
          </S.MapEditWrapper>
        )}

        <S.GroupHeader>
          <S.GroupTitle>
            <BusinessIcon />
            Client
          </S.GroupTitle>
        </S.GroupHeader>
        <Box sx={{ px: 2, pb: 1.5 }}>
          <PartyCard
            kind="client"
            record={client}
            addressText={client?.address || ''}
            keys={{
              name: 'clientName',
              telephone: 'clientTelephone',
              mobile: 'clientMobile',
              email: 'clientEmail',
              address: 'clientAddress',
            }}
            editingField={editingField}
            editValue={editValue}
            savingField={savingField}
            candidates={clientsQuery.data ?? []}
            busy={linkingExisting}
            changing={changingParty === 'client'}
            onChangingChange={(v) => setChangingParty(v ? 'client' : null)}
            onEditValueChange={setEditValue}
            onStartEdit={handleEditClick}
            onCancelEdit={handleCancelEdit}
            onSave={(field) => handleSaveField(field)}
            onUseExisting={(id) => handleUseExisting('client', id)}
            onCreateNew={(name) => handleCreateAndLink('client', name)}
          />
        </Box>

        <S.DividerLine />
        <S.GroupHeader>
          <S.GroupTitle>Job Information</S.GroupTitle>
          <S.GroupCaption>Core details stored on this job.</S.GroupCaption>
        </S.GroupHeader>

        <S.FieldRow>
          <S.FieldIconContainer><FlagIcon /></S.FieldIconContainer>
          <S.FieldLabel>Job Status</S.FieldLabel>

          {editingField === 'status' ? (
            <S.InlineEditContainer className="edit-box">
              <Select
                size="small"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                disabled={savingField === 'status'}
                autoFocus
                sx={{ flex: 1, height: '2rem', fontSize: '0.875rem' }}
              >
                {JOB_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                ))}
              </Select>
              {savingField === 'status' ? (
                <CircularProgress size={16} sx={{ ml: 1 }} />
              ) : (
                <Box display="flex">
                  <IconButton size="small" onClick={() => handleSaveField('status')} color="primary">
                    <CheckIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" onClick={handleCancelEdit} color="error">
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </S.InlineEditContainer>
          ) : (
            <>
              <S.FieldValue>{formatStatus(job.status)}</S.FieldValue>
              <S.FieldAction>
                <S.ActionButton variant="text" onClick={() => handleEditClick('status', job.status || '')}>
                  Edit
                </S.ActionButton>
              </S.FieldAction>
            </>
          )}
        </S.FieldRow>

        <S.FieldRow>
          <S.FieldIconContainer><DescriptionIcon /></S.FieldIconContainer>
          <S.FieldLabel>Template</S.FieldLabel>
          <S.FieldValue>{template?.name || job.templateName || '-'}</S.FieldValue>
        </S.FieldRow>

        <S.FieldRow>
          <S.FieldIconContainer><CategoryIcon /></S.FieldIconContainer>
          <S.FieldLabel>Job No</S.FieldLabel>
          <S.FieldValue>#{job.jobRef ?? job.id}</S.FieldValue>
        </S.FieldRow>

        {renderEditableRow(<PlaceIcon />, 'Site Address', 'siteAddress', formatAddress(job.address))}

        {editingField === 'siteAddress' && (
          <S.MapEditWrapper>
            <S.StyledGoogleMap
              height="15rem"
              center={mapCenter}
              zoom={mapZoom}
              markers={selectedMapAddress ? [selectedMapAddress] : []}
              selectedLocation={selectedMapAddress}
              onLocationSelect={handleLocationSelect}
              confirmBeforeSelect
              showSearchBox={true}
              searchInitialValue={job.address?.street || undefined}
            />
            {savingField === 'siteAddress' && <CircularProgress size={16} />}
          </S.MapEditWrapper>
        )}

        <S.FieldRow>
          <S.FieldIconContainer><InventoryIcon /></S.FieldIconContainer>
          <S.FieldLabel>Assets</S.FieldLabel>
          <S.FieldValue $notSet={!assetNames}>{assetNames || 'Not set'}</S.FieldValue>
          {!assetNames ? (
            <S.FieldAction>
              <S.ActionButton variant="text" onClick={handleAssignAsset}>
                Assign
              </S.ActionButton>
            </S.FieldAction>
          ) : (
            <S.FieldAction>
              <S.ActionButton variant="text" color="error" onClick={handleReturnAsset}>
                Return
              </S.ActionButton>
            </S.FieldAction>
          )}
        </S.FieldRow>

        <CollapsibleGroup title="Dates and system info" defaultOpen={false}>
        <S.FieldRow>
          <S.FieldIconContainer><CalendarTodayIcon /></S.FieldIconContainer>
          <S.FieldLabel>Created</S.FieldLabel>
          <S.FieldValue>{formatDate(job.createdAt)}</S.FieldValue>
        </S.FieldRow>

        <S.FieldRow>
          <S.FieldIconContainer><SyncIcon /></S.FieldIconContainer>
          <S.FieldLabel>Updated</S.FieldLabel>
          <S.FieldValue>{formatDate(job.updatedAt)}</S.FieldValue>
        </S.FieldRow>

        </CollapsibleGroup>

        {sortedTemplateFields.length > 0 && (
          <>
            <S.DividerLine />
            <CollapsibleGroup
              title={templateDisplayName ? `${templateDisplayName} template fields` : 'Template fields'}
              count={sortedTemplateFields.length}
            >
              <S.GroupCaption sx={{ px: 2.5, pb: 0.5, display: 'block' }}>
                Values are saved on this job only and don&apos;t change the customer or client records.
              </S.GroupCaption>
            {sortedTemplateFields.map((field) => renderCustomFieldRow(field))}
            </CollapsibleGroup>
          </>
        )}

      </S.FieldsList>
    </S.SectionContainer>
  );
};
