import React, { useEffect, useMemo, useState } from 'react';
import LocationMapField from './LocationMapField';
import CustomAddressField from './CustomAddressField';
import { isAddressField } from '../../../../utils/customAddressField';
import { isPhoneField } from '../../../../utils/customPhoneField';
import { useFormContext, useWatch } from 'react-hook-form';
import { JobFormSchema } from '../../schema/JobFormSchema';
import { useSchema } from '../../../../utils/validation';
import { Input } from '../../../../components/UI/Forms/Input';
import { Dropdown } from '../../../../components/UI/Forms/Dropdown';
import { RadioGroup } from '../../../../components/UI/Forms/Radio';
import { FormField, FormRow } from '../../../../components/UI/FormComponents';
import { jobTemplateService, companyClientService, workerService, assetService, workflowService, customerService } from '../../../../services/api';
import type {
  JobTemplateResponse,
  JobTemplateFieldResponse,
  ClientResponse,
  WorkerResponse,
  AssetResponse,
  WorkflowResponse,
  CustomerResponse,
} from '../../../../services/api';
import { FieldType, JOB_STATUS_OPTIONS } from '../../../../enums';

interface JobFormFieldsProps {
  isEditMode?: boolean;
}

export const JobFormFields: React.FC<JobFormFieldsProps> = ({ isEditMode = false }) => {
  const { placeHolders, fieldLabels, fieldTitles, isRequireds } = useSchema(JobFormSchema);
  const [templates, setTemplates] = useState<JobTemplateResponse[]>([]);
  const [templateFields, setTemplateFields] = useState<JobTemplateFieldResponse[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [workers, setWorkers] = useState<WorkerResponse[]>([]);
  const [assets, setAssets] = useState<AssetResponse[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowResponse[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingWorkers, setLoadingWorkers] = useState(true);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [loadingWorkflows, setLoadingWorkflows] = useState(true);

  const { control } = useFormContext();
  const selectedTemplateId = useWatch({ control, name: fieldTitles.templateId });

  // Fetch templates, clients, and workers on mount
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const response = await jobTemplateService.getAllTemplates();
        const templatesData = Array.isArray(response.data) ? response.data : [];
        setTemplates(templatesData);
      } catch (error) {
        console.error('Error fetching templates:', error);
      } finally {
        setLoadingTemplates(false);
      }
    };

    const fetchCustomers = async () => {
      try {
        setLoadingCustomers(true);
        const response = await customerService.getAllCustomers();
        const customersData = Array.isArray(response.data) ? response.data : [];
        setCustomers(customersData);
      } catch (error) {
        console.error('Error fetching customers:', error);
      } finally {
        setLoadingCustomers(false);
      }
    };

    const fetchClients = async () => {
      try {
        setLoadingClients(true);
        const response = await companyClientService.getAllClients();
        const clientsData = Array.isArray(response.data) ? response.data : [];
        setClients(clientsData);
      } catch (error) {
        console.error('Error fetching clients:', error);
      } finally {
        setLoadingClients(false);
      }
    };

    const fetchWorkers = async () => {
      try {
        setLoadingWorkers(true);
        const response = await workerService.getAllWorkers();
        const workersData = Array.isArray(response.data) ? response.data : [];
        setWorkers(workersData);
      } catch (error) {
        console.error('Error fetching workers:', error);
      } finally {
        setLoadingWorkers(false);
      }
    };

    const fetchAssets = async () => {
      try {
        setLoadingAssets(true);
        // Fetch all non-archived assets so currently assigned ones also appear in edit mode
        const { data: nonArchivedAssets } = await assetService.getAllAssetPages();
        setAssets(nonArchivedAssets);
      } catch (error) {
        console.error('Error fetching assets:', error);
      } finally {
        setLoadingAssets(false);
      }
    };

    const fetchWorkflows = async () => {
      try {
        setLoadingWorkflows(true);
        const response = await workflowService.getAllWorkflows();
        const workflowsData = Array.isArray(response.data) ? response.data : [];
        setWorkflows(workflowsData);
      } catch (error) {
        console.error('Error fetching workflows:', error);
      } finally {
        setLoadingWorkflows(false);
      }
    };

    fetchTemplates();
    fetchCustomers();
    fetchClients();
    fetchWorkers();
    fetchAssets();
    fetchWorkflows();
  }, []);

  // Fetch template fields when template is selected
  useEffect(() => {
    const fetchTemplateFields = async () => {
      if (!selectedTemplateId) {
        setTemplateFields([]);
        return;
      }

      // Extract the value if selectedTemplateId is an object
      const templateIdValue =
        typeof selectedTemplateId === 'object' && selectedTemplateId !== null
          ? (selectedTemplateId as { value: string }).value
          : selectedTemplateId;

      const templateIdNumber = Number(templateIdValue);
      if (isNaN(templateIdNumber) || templateIdNumber <= 0) {
        console.warn('Invalid template ID:', selectedTemplateId);
        setTemplateFields([]);
        return;
      }

      try {
        const response = await jobTemplateService.getTemplateFields(templateIdNumber);
        const fieldsData = Array.isArray(response.data) ? response.data : [];
        console.log('Fetched template fields:', fieldsData);
        setTemplateFields(fieldsData);
      } catch (error) {
        console.error('Error fetching template fields:', error);
        setTemplateFields([]);
      }
    };

    fetchTemplateFields();
  }, [selectedTemplateId]);

  const templateOptions = useMemo(() => {
    return templates.map((template) => ({
      label: template.name || '',
      value: template.id?.toString() || '',
    }));
  }, [templates]);

  const customerOptions = useMemo(() => {
    return customers.map((customer) => ({
      label: customer.name || '',
      value: customer.id?.toString() || '',
    }));
  }, [customers]);

  const clientOptions = useMemo(() => {
    return clients.map((client) => ({
      label: client.name || '',
      value: client.id?.toString() || '',
    }));
  }, [clients]);

  const workerOptions = useMemo(() => {
    return workers.map((worker) => ({
      label: worker.name || '',
      value: worker.id?.toString() || '',
    }));
  }, [workers]);

  const assetOptions = useMemo(() => {
    return assets.map((asset) => ({
      label: asset.name || '',
      value: asset.id?.toString() || '',
    }));
  }, [assets]);

  const workflowOptions = useMemo(() => {
    return workflows.map((workflow) => ({
      label: workflow.name || '',
      value: workflow.id?.toString() || '',
    }));
  }, [workflows]);

  // Memoize dropdown options to prevent re-parsing on every render
  const dropdownOptionsMap = useMemo(() => {
    const map = new Map<number, Array<{ label: string; value: string }>>();
    templateFields.forEach((field) => {
      if (field.jobFieldType === FieldType.DROPDOWN && field.options) {
        const options = field.options
          .split(',')
          .map((opt) => {
            const trimmedOpt = opt.trim();
            return {
              label: trimmedOpt,
              value: trimmedOpt,
            };
          })
          .filter((opt) => opt.label && opt.value);

        map.set(field.id!, options);

        // Debug logging (only once during memoization)
        console.log(`Dropdown field "${field.label}" (ID: ${field.id}):`, {
          rawOptions: field.options,
          parsedOptions: options,
          optionsCount: options.length,
        });
      }
    });
    return map;
  }, [templateFields]);

  // Render input based on field type
  const renderFieldInput = (field: JobTemplateFieldResponse) => {
    // Use field ID as the key, not field name
    const fieldName = `field_${field.id}`;

    if (isAddressField(field)) {
      return <CustomAddressField fieldId={field.id!} />;
    }

    if (isPhoneField(field)) {
      return (
        <Input
          type="tel"
          inputProps={{ inputMode: 'tel' }}
          name={fieldName}
          placeholder={`Enter ${field.label}`}
          hideErrorMessage={false}
        />
      );
    }

    switch (field.jobFieldType) {
      case FieldType.TEXT:
        return <Input name={fieldName} placeholder={`Enter ${field.label}`} hideErrorMessage={false} />;

      case FieldType.NUMBER:
        // type="text" avoids the native number input silently stripping a leading zero
        // (e.g. phone numbers like "07598655422" losing the leading 0).
        return (
          <Input
            type="text"
            inputProps={{ inputMode: 'numeric', pattern: '[0-9.\\-]*' }}
            name={fieldName}
            placeholder={`Enter ${field.label}`}
            hideErrorMessage={false}
          />
        );

      case FieldType.DATE:
        return <Input type="date" name={fieldName} hideErrorMessage={false} />;

      case FieldType.BOOLEAN:
        return (
          <RadioGroup
            name={fieldName}
            options={[
              { label: 'Yes', value: 'true' },
              { label: 'No', value: 'false' },
            ]}
          />
        );

      case FieldType.DROPDOWN: {
        const options = dropdownOptionsMap.get(field.id!) || [];

        // Log warning if no options available
        if (options.length === 0) {
          console.warn(`Dropdown field "${field.label}" (ID: ${field.id}) has no options.`);
        }

        return (
          <Dropdown
            name={fieldName}
            preFetchedOptions={options}
            placeHolder={`Select ${field.label}`}
            fullWidth={true}
            disablePortal={true}
          />
        );
      }

      default:
        return <Input name={fieldName} placeholder={`Enter ${field.label}`} hideErrorMessage={false} />;
    }
  };

  return (
    <>
      <FormRow>
        <FormField label={fieldLabels.templateId} required={isRequireds.templateId}>
          <Dropdown
            name={fieldTitles.templateId}
            preFetchedOptions={templateOptions}
            placeHolder={placeHolders.templateId}
            isPreFetchLoading={loadingTemplates}
            disabled={isEditMode}
            disablePortal={true}
            fullWidth={true}
          />
        </FormField>

        <FormField label={fieldLabels.status} required={isRequireds.status}>
          <Dropdown
            name={fieldTitles.status}
            preFetchedOptions={JOB_STATUS_OPTIONS}
            placeHolder={placeHolders.status}
            disablePortal={true}
            fullWidth={true}
            disabled={!selectedTemplateId}
          />
        </FormField>
      </FormRow>

      <FormRow>
        <FormField label={fieldLabels.customerId} required={isRequireds.customerId}>
          <Dropdown
            name={fieldTitles.customerId}
            preFetchedOptions={customerOptions}
            placeHolder={placeHolders.customerId}
            isPreFetchLoading={loadingCustomers}
            disablePortal={true}
            fullWidth={true}
          />
        </FormField>

        <FormField label={fieldLabels.clientId} required={isRequireds.clientId}>
          <Dropdown
            name={fieldTitles.clientId}
            preFetchedOptions={clientOptions}
            placeHolder={placeHolders.clientId}
            isPreFetchLoading={loadingClients}
            disablePortal={true}
            fullWidth={true}
            disabled={clientOptions.length === 0}
          />
        </FormField>
      </FormRow>

      <FormRow>
        <FormField label={fieldLabels.assignedWorkerId} required={isRequireds.assignedWorkerId}>
          <Dropdown
            name={fieldTitles.assignedWorkerId}
            preFetchedOptions={workerOptions}
            placeHolder={placeHolders.assignedWorkerId}
            isPreFetchLoading={loadingWorkers}
            disablePortal={true}
            fullWidth={true}
            disabled={workerOptions.length === 0}
          />
        </FormField>

        <FormField label={fieldLabels.workflowId} required={isRequireds.workflowId}>
          <Dropdown
            name={fieldTitles.workflowId}
            preFetchedOptions={workflowOptions}
            placeHolder={placeHolders.workflowId}
            isPreFetchLoading={loadingWorkflows}
            disablePortal={true}
            fullWidth={true}
            disabled={workflowOptions.length === 0}
          />
        </FormField>
      </FormRow>

      <FormRow>
        <FormField label={fieldLabels.assetIds} required={isRequireds.assetIds}>
          <Dropdown
            name={fieldTitles.assetIds}
            preFetchedOptions={assetOptions}
            placeHolder={placeHolders.assetIds}
            isPreFetchLoading={loadingAssets}
            disablePortal={true}
            fullWidth={true}
            multiple={true}
          />
        </FormField>
      </FormRow>

      <LocationMapField namePrefix="address" />

      {/* Dynamic fields based on template */}
      {templateFields.length > 0 && (
        <>
          {templateFields
            .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
            .map((field) => (
              <FormField key={field.id} label={field.label || field.name || ''} required={field.required}>
                {renderFieldInput(field)}
              </FormField>
            ))}
        </>
      )}
    </>
  );
};
