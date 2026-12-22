import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useGlobalModalInnerContext } from '../../../../../components/UI/GlobalModal/context';
import { workerService, workflowService } from '../../../../../services/api';
import type { WorkerResponse, WorkflowResponse } from '../../../../../services/api';
import { useDashboardPreferences } from '../../../../company/dashboardQueries';
import type { WizardData } from '../AddJobWizard';
import GoogleMap from '../../../../../components/UI/GoogleMap/GoogleMap';
import type { PlaceDetails } from '../../../../../components/UI/GoogleMap';
import { GOOGLE_MAPS_CONFIG, isGoogleMapsConfigured } from '../../../../../config/googleMaps';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { getInitials } from '../../../../../utils/getInitials';
import { floowColors } from '../../../../../theme/colors';

interface Step3Props {
  onStepComplete: (data: Partial<WizardData>) => void;
  initialData: WizardData;
  isEditMode?: boolean;
}

interface SelectableBoxProps {
  label: string;
  sublabel?: string;
  selected: boolean;
  onClick: () => void;
  /** "person" = pill with initials avatar (workers), "chip" = plain rounded chip (workfloows). */
  kind?: 'person' | 'chip';
}

const INK = floowColors.brand.ink;
const LIME = floowColors.brand.lime;


const SelectableItem: React.FC<SelectableBoxProps> = ({ label, selected, onClick, kind = 'chip' }) => {
  const isPerson = kind === 'person';
  return (
    <ButtonBase
      onClick={onClick}
      aria-pressed={selected}
      sx={(theme) => {
        const dark = theme.palette.mode === 'dark';
        const onBg = dark ? LIME : INK;
        const onFg = dark ? INK : '#FFFFFF';
        return {
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          height: isPerson ? 44 : 40,
          pl: isPerson ? 0.75 : 1.75,
          pr: isPerson ? 2 : 1.75,
          borderRadius: isPerson ? 999 : '12px',
          border: '1px solid',
          borderColor: selected ? onBg : theme.palette.divider,
          bgcolor: selected ? onBg : theme.palette.background.paper,
          color: selected ? onFg : theme.palette.text.primary,
          fontFamily: 'inherit',
          fontSize: isPerson ? 14 : 13,
          fontWeight: 500,
          textAlign: 'left',
          transition: 'transform 0.12s ease, background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease',
          '&:active': { transform: 'scale(0.97)' },
          '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
        };
      }}
    >
      {isPerson && (
        <Box
          aria-hidden="true"
          sx={(theme) => ({
            width: 32,
            height: 32,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 600,
            flexShrink: 0,
            bgcolor: selected ? (theme.palette.mode === 'dark' ? INK : LIME) : theme.palette.action.hover,
            color: selected ? (theme.palette.mode === 'dark' ? LIME : INK) : theme.palette.text.secondary,
          })}
        >
          {getInitials(label, '')}
        </Box>
      )}
      {label}
    </ButtonBase>
  );
};

interface SelectableSectionProps {
  label: string;
  loading: boolean;
  emptyMessage: string;
  children: React.ReactNode;
  isEmpty: boolean;
}

const SelectableSection: React.FC<SelectableSectionProps> = ({ label, loading, emptyMessage, children, isEmpty }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
    <Typography component="span" sx={{ fontSize: 13, fontWeight: 600 }}>
      {label}
    </Typography>
    {loading ? (
      <Typography sx={{ fontSize: 13 }} color="text.disabled">
        Loading…
      </Typography>
    ) : isEmpty ? (
      <Box
        sx={{
          p: 1.75,
          borderRadius: '14px',
          border: '1px dashed',
          borderColor: 'divider',
          fontSize: 13,
          color: 'text.secondary',
        }}
      >
        {emptyMessage}
      </Box>
    ) : (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{children}</Box>
    )}
  </Box>
);

export const Step3AssignDetails: React.FC<Step3Props> = ({ onStepComplete, initialData, isEditMode = false }) => {
  const {
    updateModalTitle,
    updateGlobalModalInnerConfig,
    updateOnConfirm,
    setSkipResetModal,
    updateActiveScreen,
    activeScreen,
  } = useGlobalModalInnerContext();
  const { showError } = useSnackbar();

  const [workers, setWorkers] = useState<WorkerResponse[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowResponse[]>([]);
  const [loadingWorkers, setLoadingWorkers] = useState(true);
  const [loadingWorkflows, setLoadingWorkflows] = useState(true);

  const [selectedWorkerIds, setSelectedWorkerIds] = useState<number[]>(initialData.assignedWorkerIds ?? []);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | undefined>(initialData.workflowId);
  const { primaryWorkflowId, isReady: preferencesReady } = useDashboardPreferences();
  const didPreselectWorkflow = useRef(false);

  // A workflow is required, so start with the company's default one picked (or the first).
  // Done once, so a user who then un-picks it is not overruled.
  useEffect(() => {
    // Wait for the company's preferences too, or the first workflow would win the race
    if (didPreselectWorkflow.current || isEditMode || loadingWorkflows || !preferencesReady || workflows.length === 0) return;
    didPreselectWorkflow.current = true;
    if (selectedWorkflowId !== undefined) return;
    const preferred = workflows.find((w) => w.id === primaryWorkflowId) ?? workflows[0];
    if (preferred?.id != null) setSelectedWorkflowId(preferred.id);
  }, [isEditMode, loadingWorkflows, preferencesReady, workflows, primaryWorkflowId, selectedWorkflowId]);


  // Selected location from the map search
  const [selectedLocation, setSelectedLocation] = useState<PlaceDetails | null>(
    initialData.address
      ? initialData.address.latitude != null && initialData.address.longitude != null
        ? {
            address: initialData.address.fullAddress,
            location: {
              lat: initialData.address.latitude,
              lng: initialData.address.longitude,
            },
          }
        : {
            // No real coordinates were saved (a manual/ungeocoded address) — rebuild this
            // as isManualAddressOnly rather than substituting the default center as if it
            // were a real point, otherwise a Back-then-Next (or reopening this job in edit
            // mode) would silently re-fabricate and re-save a fake "real" location.
            address: initialData.address.fullAddress,
            location: { lat: 0, lng: 0 },
            isManualAddressOnly: true,
          }
      : null
  );

  // When Google can't geocode a typed/pasted address, `isManualAddressOnly` is true and
  // `location` is a placeholder {lat: 0, lng: 0} — not a real point. Keep the full place
  // (including the typed address text) in `selectedLocation` since it's also the source
  // for the address payload below, but derive a separate "real point to show a pin for"
  // value so the map never centers/markers on that fake point (mirrors LocationMapField.tsx
  // / CustomAddressField.tsx).
  const mapPin = selectedLocation && !selectedLocation.isManualAddressOnly ? selectedLocation : null;
  const mapCenter = mapPin?.location ?? GOOGLE_MAPS_CONFIG.defaultCenter;
  const mapZoom = mapPin ? 15 : GOOGLE_MAPS_CONFIG.defaultZoom;

  const handleLocationSelect = (place: PlaceDetails) => {
    setSelectedLocation(place);
  };

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        setLoadingWorkers(true);
        const resp = await workerService.getAllWorkers();
        setWorkers(Array.isArray(resp.data) ? resp.data : []);
      } catch (error) {
        console.error('Error fetching workers:', error);
      } finally {
        setLoadingWorkers(false);
      }
    };

    const fetchWorkflows = async () => {
      try {
        setLoadingWorkflows(true);
        const resp = await workflowService.getAllWorkflows();
        setWorkflows(Array.isArray(resp.data) ? resp.data : []);
      } catch (error) {
        console.error('Error fetching workflows:', error);
      } finally {
        setLoadingWorkflows(false);
      }
    };

    fetchWorkers();
    fetchWorkflows();
  }, []);

  const workerOptions = useMemo(() => workers.map((w) => ({ label: w.name || '', id: w.id! })), [workers]);
  const workflowOptions = useMemo(() => workflows.map((w) => ({ label: w.name || '', id: w.id! })), [workflows]);


  const handleWorkerClick = (id: number) =>
    setSelectedWorkerIds((prev) => (prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]));
  const handleWorkflowClick = (id: number) => setSelectedWorkflowId((prev) => (prev === id ? undefined : id));


  const onConfirmRef = useRef<() => void>(() => {});

  useEffect(() => {
    onConfirmRef.current = () => {
      if (!selectedWorkflowId && !loadingWorkflows && workflows.length > 0) {
        showError('Please select a workfloow before proceeding');
        return;
      }
      onStepComplete({
        assignedWorkerIds: selectedWorkerIds,
        workflowId: selectedWorkflowId,
        summary: {
          workerNames: workerOptions.filter((w) => selectedWorkerIds.includes(w.id)).map((w) => w.label),
          workflowName: workflowOptions.find((w) => w.id === selectedWorkflowId)?.label,
          location: selectedLocation?.address || undefined,
        },

        address: selectedLocation
          ? {
              fullAddress: selectedLocation.address,
              street: selectedLocation.address,
              city: selectedLocation.city,
              state: selectedLocation.state,
              postalCode: selectedLocation.postalCode,
              country: selectedLocation.country,
              // Never write the {0,0} placeholder as if it were a real geocoded point —
              // see the isManualAddressOnly comment on mapCenter/mapZoom above.
              latitude: selectedLocation.isManualAddressOnly ? null : selectedLocation.location.lat,
              longitude: selectedLocation.isManualAddressOnly ? null : selectedLocation.location.lng,
            }
          : undefined,
      });
      updateActiveScreen(activeScreen + 1);
    };
  }, [
    selectedWorkerIds,
    selectedWorkflowId,

    selectedLocation,
    onStepComplete,
    updateActiveScreen,
    activeScreen,
    showError,
    loadingWorkflows,
    workflows,
    workerOptions,
    workflowOptions,
  ]);

  useEffect(() => {
    updateModalTitle('Assign Details');
    updateGlobalModalInnerConfig({ confirmModalButtonText: 'Next' });
    setSkipResetModal?.(true);
    updateOnConfirm(() => onConfirmRef.current());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
      <Box sx={{ opacity: isEditMode ? 0.6 : 1, pointerEvents: isEditMode ? 'none' : 'auto' }}>
        <SelectableSection
          label="Assign Worker"
          loading={loadingWorkers}
          isEmpty={!loadingWorkers && workerOptions.length === 0}
          emptyMessage="No workers found. Add workers from the Workers section, or continue without assigning one."
        >
          {workerOptions.map((w) => (
            <SelectableItem
              key={w.id}
              label={w.label}
              kind="person"
              selected={selectedWorkerIds.includes(w.id)}
              onClick={() => handleWorkerClick(w.id)}
            />
          ))}
        </SelectableSection>
      </Box>

      <Box sx={{ opacity: isEditMode ? 0.6 : 1, pointerEvents: isEditMode ? 'none' : 'auto' }}>
        <SelectableSection
          label={`Workfloow${!loadingWorkflows && workflowOptions.length > 0 ? ' *' : ''}`}
          loading={loadingWorkflows}
          isEmpty={!loadingWorkflows && workflowOptions.length === 0}
          emptyMessage="No workfloows found. Create a workfloow from the Workfloows section, or continue without one."
        >
          {workflowOptions.map((w) => (
            <SelectableItem
              key={w.id}
              label={w.label}
              selected={selectedWorkflowId === w.id}
              onClick={() => handleWorkflowClick(w.id)}
            />
          ))}
        </SelectableSection>
      </Box>



      {/* Location — search address and pin it on the map */}
      <Box>
        <Typography component="span" sx={{ display: 'block', fontSize: 13, fontWeight: 600, mb: 1.25 }}>
          Location
        </Typography>

        {isGoogleMapsConfigured() ? (
          <Box sx={{ height: 300, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <GoogleMap
              center={mapCenter}
              zoom={mapZoom}
              markers={mapPin ? [mapPin] : []}
              selectedLocation={mapPin}
              onLocationSelect={handleLocationSelect}
              confirmBeforeSelect
              showSearchBox
              searchInitialValue={selectedLocation?.address}
              height="300px"
            />
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Google Maps API key not configured.
          </Typography>
        )}
      </Box>
    </Box>
  );
};
