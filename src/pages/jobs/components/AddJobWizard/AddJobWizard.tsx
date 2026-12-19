import React, { useState, useEffect } from 'react';
import { Box, Stepper, Step, StepLabel } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal/context';
import { jobService } from '../../../../services/api';
import { Loader } from '../../../../components/UI';
import { Step1TemplateCustomer } from './steps/Step1TemplateCustomer';
import { Step2Client } from './steps/Step2Client';
import { Step3AssignDetails } from './steps/Step3AssignDetails';
import { Step4CustomFields } from './steps/Step4CustomFields';
import { WIZARD_STEPS } from './wizardSteps';

/**
 * Display names collected as each step is completed. Used only for read-only
 * summaries (e.g. the work-order ticket in CreateJobSheet) — never sent to the API.
 */
export interface WizardSummary {
  templateName?: string;
  customerName?: string;
  clientName?: string;
  workerNames?: string[];
  workflowName?: string;
  location?: string;
}

export interface WizardData {
  summary?: WizardSummary;
  templateId?: number;
  customerId?: number;
  newCustomerData?: {
    name: string;
    email?: string;
    telephone?: string;
    mobile?: string;
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  clientId?: number;
  newClientData?: {
    name: string;
    email?: string;
    telephone?: string;
    mobile?: string;
    address?: string;
  };
  assignedWorkerIds?: number[];
  workflowId?: number;
  assetIds?: number[];
  fieldValues?: { [key: string]: unknown };
  // Step 4 form state, kept when the user steps back so custom fields are not lost.
  draftFormValues?: { [key: string]: unknown };
  address?: {
    fullAddress: string;
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    // null (not just absent) specifically means "Google couldn't geocode this address" —
    // see Step3AssignDetails' handleLocationSelect / isManualAddressOnly guard. Downstream
    // consumers (Step4CustomFields) already treat null the same as absent via `!= null`.
    latitude?: number | null;
    longitude?: number | null;
  };
}


const stepIn = keyframes`
  from { opacity: 0; transform: translateX(16px); }
  to { opacity: 1; transform: none; }
`;

interface AddJobWizardProps {
  onSuccess?: () => void;
  jobId?: number;
  /**
   * 'modal' (default) renders its own MUI Stepper, for use inside GlobalModal.
   * 'sheet' leaves the stepper to the host (CreateJobSheet) and animates step changes.
   */
  variant?: 'modal' | 'sheet';
  /** Called whenever the collected wizard data changes. */
  onDataChange?: (data: WizardData) => void;
}

export const AddJobWizard: React.FC<AddJobWizardProps> = ({ onSuccess, jobId, variant = 'modal', onDataChange }) => {
  const { activeScreen } = useGlobalModalInnerContext();
  const [wizardData, setWizardData] = useState<WizardData>({});
  const [originalAssetIds, setOriginalAssetIds] = useState<number[]>([]);
  const [loadingJob, setLoadingJob] = useState(!!jobId);

  useEffect(() => {
    if (!jobId) return;
    setLoadingJob(true);
    jobService
      .getJobById(jobId)
      .then((res) => {
        const job = res.data;
        const fieldValues: { [key: string]: unknown } = {};
        if (job.fieldValues) {
          Object.entries(job.fieldValues).forEach(([key, fv]) => {
            if (fv && typeof fv === 'object' && 'value' in fv) {
              fieldValues[key] = fv.value;
            }
          });
        }
        const loadedAssetIds = job.assetIds ?? [];
        setOriginalAssetIds(loadedAssetIds);
        setWizardData({
          templateId: job.templateId,
          customerId: job.customerId,
          clientId: job.clientId,
          assignedWorkerIds: job.assignedWorkerIds ?? [],
          workflowId: job.workflowId,
          assetIds: loadedAssetIds,
          fieldValues,
          address: job.address
            ? {
                fullAddress: [
                  job.address.street,
                  job.address.city,
                  job.address.state,
                  job.address.postalCode,
                  job.address.country,
                ]
                  .filter(Boolean)
                  .join(', '),
                street: job.address.street,
                city: job.address.city,
                state: job.address.state,
                postalCode: job.address.postalCode,
                country: job.address.country,
                latitude: job.address.latitude,
                longitude: job.address.longitude,
              }
            : undefined,
        });
      })
      .finally(() => setLoadingJob(false));
  }, [jobId]);

  useEffect(() => {
    onDataChange?.(wizardData);
  }, [wizardData, onDataChange]);

  const onStepComplete = (data: Partial<WizardData>) => {
    setWizardData((prev) => ({
      ...prev,
      ...data,
      // A different template has different custom fields, so drop the old draft.
      ...(data.templateId !== undefined && data.templateId !== prev.templateId ? { draftFormValues: undefined } : {}),
      // Merge display names rather than replacing them, so each step only sets its own.
      summary: { ...prev.summary, ...data.summary },
    }));
  };

  const renderStep = () => {
    if (activeScreen === 0) {
      return <Step1TemplateCustomer onStepComplete={onStepComplete} initialData={wizardData} />;
    }
    if (activeScreen === 1) {
      return <Step2Client onStepComplete={onStepComplete} initialData={wizardData} />;
    }
    if (activeScreen === 2) {
      return <Step3AssignDetails onStepComplete={onStepComplete} initialData={wizardData} isEditMode={!!jobId} />;
    }
    return (
      <Step4CustomFields
        wizardData={wizardData}
        onStepComplete={onStepComplete}
        onSuccess={onSuccess}
        jobId={jobId}
        originalAssetIds={originalAssetIds}
      />
    );
  };

  if (loadingJob) return <Loader size={40} centered minHeight="380px" />;

  if (variant === 'sheet') {
    return (
      <Box
        key={activeScreen}
        sx={{
          width: '100%',
          animation: `${stepIn} 0.26s cubic-bezier(0.16, 1, 0.3, 1)`,
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        {renderStep()}
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
      <Stepper activeStep={activeScreen} alternativeLabel>
        {WIZARD_STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Box sx={{ minHeight: 380 }}>{renderStep()}</Box>
    </Box>
  );
};
