import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import type { ViewTab } from './JobFilterPanel';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import { Search } from '../../../../components/UI/Search';
import Table from '../../../../components/UI/Table/Table';
import type { ITableAction } from '../../../../components/UI/Table/ITable';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../../components/UI/GlobalModal';
import { isAddressField, parseAddressFieldValue } from '../../../../utils/customAddressField';
import {
  jobService,
  jobTemplateService,
  assetService,
  customerService,
  companyClientService,
  workflowService,
  jobWorkflowService,
} from '../../../../services/api';
import type {
  JobResponse,
  JobCreateRequest,
  JobTemplateFieldResponse,
  AssetResponse,
  CustomerResponse,
  ClientResponse,
  WorkflowResponse,
  WorkflowStepResponse,
  JobWorkflowResponse,
  JobFilters,
} from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { generateJobColumns, type JobTableRow } from './DataColumn';
import { getCurrentStepName } from '../../utils/jobStepUtils';
import { CreateJobSheet } from '../CreateJobSheet';
import { useFetch, useCanMutate } from '../../../../hooks';
import { JobFilterPanel } from './JobFilterPanel';
import { FilterChip, ClearAllChip } from './JobsList.styles';
import {
  HeaderControls,
  FilterButtonWrapper,
  FilterCountBadge,
  FilterTuneIcon,
  ChipsRow,
} from './JobFilterPanel.styles';
import { IconButton } from '../../../../components/UI/Button';
import { Badge } from '../../../../components/UI/Badge';
import { JOB_STATUS_OPTIONS } from '../../../../enums';

export const JobsList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewTab, setViewTab] = useState<ViewTab>(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'completed' || tabParam === 'archived' || tabParam === 'cancelled') {
      return tabParam;
    }
    return 'active';
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'completed' || tabParam === 'archived' || tabParam === 'cancelled') {
      setViewTab(tabParam);
      // Clean query parameter
      searchParams.delete('tab');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // "Created today" view, opened from the sidebar's Today card (?created=today)
  // "New jobs" view, opened from the dashboard's Needs attention list (?status=NEW)
  const [createdToday, setCreatedToday] = useState(() => searchParams.get('created') === 'today');
  useEffect(() => {
    if (searchParams.get('created') === 'today') {
      setCreatedToday(true);
      setViewTab('active');
      searchParams.delete('created');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const [hasShownNoTemplateModal, setHasShownNoTemplateModal] = useState(false);
  // Design 6 create/edit job side sheet (replaces the AddJobWizard GlobalModal).
  const [jobSheet, setJobSheet] = useState<{ open: boolean; jobId?: number }>({ open: false });
  // ?search= comes from the search box in the top bar
  const [searchInput, setSearchInput] = useState(() => searchParams.get('search') ?? '');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [searchKey, setSearchKey] = useState(0);
  const [filters, setFilters] = useState<JobFilters>(() =>
    searchParams.get('status') === 'NEW' ? { status: 'NEW' } : {}
  );
  // Opened (or re-opened) with ?status=NEW: use the normal status filter, then tidy the URL.
  useEffect(() => {
    if (searchParams.get('status') === 'NEW') {
      setFilters((prev) => ({ ...prev, status: 'NEW' }));
      setViewTab('active');
      searchParams.delete('status');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedJobIds, setSelectedJobIds] = useState<(string | number)[]>([]);
  const [highlightedJobId, setHighlightedJobId] = useState<string | number | undefined>(undefined);

  const location = useLocation();
  const hasAutoOpened = useRef(false);
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();

  // Read highlightJobId from localStorage
  useEffect(() => {
    const savedId = localStorage.getItem('highlightJobId');
    if (savedId) {
      // Use Number or String depending on format, job IDs are numbers
      setHighlightedJobId(Number(savedId));
      localStorage.removeItem('highlightJobId');
    }
  }, []);

  // A new search from the top bar while already on this page
  const urlSearch = searchParams.get('search');
  const droppedUrlSearchRef = useRef(false);
  useEffect(() => {
    // The list removed ?search= itself (see below): keep whatever was typed in the list.
    if (urlSearch === null && droppedUrlSearchRef.current) {
      droppedUrlSearchRef.current = false;
      return;
    }
    // Otherwise a missing ?search= means the top-bar box was cleared, so clear the list search too.
    const next = urlSearch ?? '';
    setSearchInput(next);
    setSearchQuery(next);
    setSearchKey((k) => k + 1);
  }, [urlSearch]);

  // Once the search is changed or cleared in the list, drop the old ?search= so the same
  // term can be searched again from the top bar. Runs only when the list's own search changes.
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;
  const lastSearchQueryRef = useRef(searchQuery);
  useEffect(() => {
    // setSearchParams changes whenever the URL does, so this also runs after a new top-bar
    // search, before searchQuery has caught up. Only act when the list's own search changed.
    if (lastSearchQueryRef.current === searchQuery) return;
    lastSearchQueryRef.current = searchQuery;
    const params = searchParamsRef.current;
    const inUrl = params.get('search');
    if (inUrl !== null && inUrl !== searchQuery) {
      droppedUrlSearchRef.current = true;
      params.delete('search');
      setSearchParams(params, { replace: true });
    }
  }, [searchQuery, setSearchParams]);

  // Debounce search input → searchQuery (triggers API refetch)
  useEffect(() => {
    const t = setTimeout(() => setSearchQuery(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data: templatesData, loading: loadingTemplates } = useFetch(() => jobTemplateService.getAllTemplates(), [], {
    onError: () => showError('Failed to load templates'),
  });
  const templates = useMemo(() => templatesData ?? [], [templatesData]);

  const { data: assetsData } = useFetch<AssetResponse[]>(() => assetService.getAllAssetPages(), [], {
    onError: (error) => console.error('Error fetching assets:', error),
  });
  const assets = useMemo<AssetResponse[]>(() => assetsData ?? [], [assetsData]);

  const { data: customersData } = useFetch<CustomerResponse[]>(() => customerService.getAllCustomers(), [], {
    onError: (error) => console.error('Error fetching customers:', error),
  });
  const customers = useMemo<CustomerResponse[]>(() => customersData ?? [], [customersData]);

  const { data: clientsData } = useFetch<ClientResponse[]>(() => companyClientService.getAllClients(), [], {
    onError: (error) => console.error('Error fetching clients:', error),
  });
  const clients = useMemo<ClientResponse[]>(() => clientsData ?? [], [clientsData]);

  const { data: workflowsData } = useFetch<WorkflowResponse[]>(() => workflowService.getAllWorkflows(), [], {
    onError: (error) => console.error('Error fetching workflows:', error),
  });
  const workflows = useMemo<WorkflowResponse[]>(() => workflowsData ?? [], [workflowsData]);

  // ─── Workflow templates & steps cache (baseline/fallback for all jobs) ────────
  const [templateStepsMap, setTemplateStepsMap] = useState<Map<number | string, WorkflowStepResponse[]>>(new Map());

  useEffect(() => {
    if (!workflows || workflows.length === 0) return;
    let isMounted = true;

    const fetchAllTemplateSteps = async () => {
      try {
        const results = await Promise.allSettled(
          workflows.map(async (w) => {
            if (!w.id) return null;
            try {
              const res = await workflowService.getWorkflowSteps(w.id);
              const steps: WorkflowStepResponse[] = Array.isArray(res.data)
                ? res.data
                : Array.isArray((res.data as any)?.steps)
                  ? (res.data as any).steps
                  : [];
              return { id: w.id, name: w.name, steps };
            } catch {
              return null;
            }
          })
        );
        if (!isMounted) return;

        const map = new Map<number | string, WorkflowStepResponse[]>();
        results.forEach((r) => {
          if (r.status === 'fulfilled' && r.value) {
            map.set(r.value.id, r.value.steps);
            if (r.value.name) {
              map.set(r.value.name.toLowerCase().trim(), r.value.steps);
            }
          }
        });
        setTemplateStepsMap(map);
      } catch (err) {
        console.error('Error fetching template steps:', err);
      }
    };

    fetchAllTemplateSteps();
    return () => {
      isMounted = false;
    };
  }, [workflows]);

  // ─── Live Job Workflows cache (per-job fetch for runtime ongoing statuses) ───
  const [jobWorkflowsMap, setJobWorkflowsMap] = useState<Map<number, JobWorkflowResponse>>(new Map());

  const fetchJobWorkflows = useCallback(async (jobsToFetch: JobResponse[]) => {
    const validJobs = jobsToFetch.filter((j) => j.id != null);
    if (validJobs.length === 0) return;

    try {
      const results = await Promise.allSettled(
        validJobs.map((j) => jobWorkflowService.getJobWorkflowByJobId(j.id!))
      );

      setJobWorkflowsMap((prev) => {
        const next = new Map(prev);
        validJobs.forEach((job, idx) => {
          const res = results[idx];
          if (res.status === 'fulfilled' && res.value?.data) {
            next.set(job.id!, res.value.data);
          }
        });
        return next;
      });
    } catch (err) {
      console.error('Error fetching job workflows:', err);
    }
  }, []);

  // Resolve template ID from active template name filter (drives dynamic columns)
  const filteredTemplateId = useMemo(
    () => (filters.templateName ? (templates.find((t) => t.name === filters.templateName)?.id ?? null) : null),
    [filters.templateName, templates]
  );

  const { data: templateFieldsData } = useFetch<JobTemplateFieldResponse[]>(
    () => jobTemplateService.getTemplateFields(filteredTemplateId!),
    [filteredTemplateId],
    {
      skip: !filteredTemplateId,
      onError: (error) => showError(extractErrorMessage(error, 'Failed to load template fields')),
    }
  );
  const templateFields = useMemo(() => templateFieldsData ?? [], [templateFieldsData]);

  // Stable filter object passed to getAllJobs — only changes when filters or searchQuery change
  const apiFilters = useMemo<JobFilters>(
    () => ({ ...filters, search: searchQuery || undefined }),
    [filters, searchQuery]
  );

  const {
    data: rawJobs,
    loading,
    refetch: fetchJobs,
  } = useFetch<JobResponse[]>(
    () => {
      if (viewTab === 'archived') return jobService.getArchivedJobs();
      if (viewTab === 'completed') return jobService.getAllJobs({ ...apiFilters, status: 'COMPLETED' });
      if (viewTab === 'cancelled') return jobService.getAllJobs({ ...apiFilters, status: 'CANCELLED' });
      return jobService.getAllJobs(apiFilters);
    },
    [viewTab, apiFilters],
    {
      skip: loadingTemplates,
      onError: (error) => showError(extractErrorMessage(error, 'Failed to load jobs')),
    }
  );

  useEffect(() => {
    if (rawJobs && rawJobs.length > 0) {
      fetchJobWorkflows(rawJobs);
    }
  }, [rawJobs, location.key, fetchJobWorkflows]);

  // Automatically refresh live workflow steps when user switches back to this browser tab
  useEffect(() => {
    const handleFocus = () => {
      if (rawJobs && rawJobs.length > 0) {
        fetchJobWorkflows(rawJobs);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [rawJobs, fetchJobWorkflows]);

  const refetchJobs = useCallback(() => {
    fetchJobs();
    if (rawJobs && rawJobs.length > 0) {
      fetchJobWorkflows(rawJobs);
    }
  }, [fetchJobs, rawJobs, fetchJobWorkflows]);

  const allJobs = useMemo<JobTableRow[]>(() => {
    const fieldsById = new Map(templateFields.filter((f) => f.id != null).map((f) => [String(f.id), f]));
    const mapped = (rawJobs ?? []).map((job: JobResponse) => {
      const fieldValues: { [key: string]: unknown } = {};
      if (job.fieldValues) {
        Object.entries(job.fieldValues).forEach(([key, fieldValueResponse]) => {
          // Preserve address fields as structured objects — String()-flattening here is what corrupted DataColumn's display before this fix.
          if (isAddressField(fieldsById.get(key))) {
            const parsed = parseAddressFieldValue(fieldValueResponse);
            if (parsed) fieldValues[key] = parsed;
            return;
          }
          if (fieldValueResponse && typeof fieldValueResponse === 'object' && 'value' in fieldValueResponse) {
            fieldValues[key] = String(fieldValueResponse.value);
          } else if (fieldValueResponse) {
            fieldValues[key] = String(fieldValueResponse);
          }
        });
      }

      const assetNames =
        job.assetIds && job.assetIds.length > 0
          ? job.assetIds
              .map((assetId) => assets.find((a) => a.id === assetId)?.name)
              .filter(Boolean)
              .join(', ')
          : undefined;

      const templateName = job.templateName || templates.find((t) => t.id === job.templateId)?.name || '-';
      const customerName = job.customerName || customers.find((c) => c.id === job.customerId)?.name || '-';
      const clientName = job.clientName || clients.find((c) => c.id === job.clientId)?.name || '-';
      const workflowName = job.workflowName || workflows.find((w) => w.id === job.workflowId)?.name || '-';

      const matchingTemplateSteps =
        (job.workflowId ? templateStepsMap.get(job.workflowId) : undefined) ||
        (workflowName && workflowName !== '-' ? templateStepsMap.get(workflowName.toLowerCase().trim()) : undefined);

      const jobWorkflow = job.id ? jobWorkflowsMap.get(job.id) : undefined;
      const currentStep = getCurrentStepName(job, jobWorkflow, matchingTemplateSteps);

      return {
        id: job.id || 0,
        jobRef: job.jobRef,
        templateId: job.templateId,
        templateName,
        customerId: job.customerId,
        customerName,
        workflowName,
        clientName,
        currentStep,
        jobValue: job.estimateTotalNet?.toString() || '-',
        postCode: job.address?.postalCode || '-',
        status: job.status || '-',
        createdAt: job.createdAt || new Date().toISOString(),
        fieldValues,
        assetIds: job.assetIds,
        assetNames,
      };
    });
    // In Active tab, filter out completed and cancelled jobs (they have their own tabs)
    if (viewTab === 'active') {
      return mapped.filter((job) => job.status !== 'COMPLETED' && job.status !== 'CANCELLED');
    }
    if (viewTab === 'completed') {
      return mapped.filter((job) => job.status === 'COMPLETED');
    }
    if (viewTab === 'cancelled') {
      return mapped.filter((job) => job.status === 'CANCELLED');
    }
    return mapped;
  }, [rawJobs, assets, templates, customers, clients, workflows, templateStepsMap, jobWorkflowsMap, viewTab, templateFields]);

  const jobs = useMemo<JobTableRow[]>(() => {
    if (!createdToday) return allJobs;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return allJobs.filter((job) => new Date(job.createdAt) >= startOfToday);
  }, [allJobs, createdToday]);

  // No-template modal on first load
  useEffect(() => {
    if (!loadingTemplates && templates.length === 0 && !hasShownNoTemplateModal) {
      setHasShownNoTemplateModal(true);
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'noTemplateWarning',
        children: (
          <ConfirmationModal
            title="No Templates Available"
            message="You need to create a job template before you can manage jobs."
            description="Job templates define the structure and fields for your jobs. Would you like to create a template now?"
            variant="default"
            confirmButtonText="Create Template"
            cancelButtonText="Cancel"
            onConfirm={() => {
              resetGlobalModalOuterProps();
              navigate('/company/jobs/templates?openAddModal=true');
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    }
  }, [
    loadingTemplates,
    templates.length,
    hasShownNoTemplateModal,
    setGlobalModalOuterProps,
    resetGlobalModalOuterProps,
    navigate,
  ]);

  const handleAddJob = useCallback(() => {
    if (!canMutate) {
      showError(reason ?? 'Your subscription is inactive.');
      return;
    }

    if (templates.length === 0) {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'noTemplateWarning',
        children: (
          <ConfirmationModal
            title="No Templates Available"
            message="You need to create a job template before creating a job."
            description="Job templates define the structure and fields for your jobs. Would you like to create a template now?"
            variant="default"
            confirmButtonText="Create Template"
            cancelButtonText="Cancel"
            onConfirm={() => {
              resetGlobalModalOuterProps();
              navigate('/company/jobs/templates?openAddModal=true');
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
      return;
    }
    setJobSheet({ open: true });
  }, [canMutate, reason, templates, navigate, setGlobalModalOuterProps, resetGlobalModalOuterProps, showError]);

  // Automatically trigger job creation modal if ?openAddModal=true query parameter is present in URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (
      queryParams.get('openAddModal') === 'true' &&
      !loadingTemplates &&
      templatesData !== undefined &&
      !hasAutoOpened.current
    ) {
      hasAutoOpened.current = true;
      // Clear the query parameter immediately to avoid duplicate popups on reload
      navigate('/company/jobs', { replace: true });
      handleAddJob();
    }
  }, [location.search, loadingTemplates, templatesData, navigate, handleAddJob]);

  const handleRowClick = useCallback((job: JobTableRow) => navigate(`/company/jobs/${job.id}/details`), [navigate]);

  const handleEditJob = useCallback(
    (job: JobTableRow) => {
      setJobSheet({ open: true, jobId: job.id });
    },
    []
  );

  const handleDeleteJob = useCallback(
    (job: JobTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteJob',
        children: (
          <ConfirmationModal
            title="Delete Job"
            message={`Are you sure you want to delete Job #${job.jobRef ?? job.id}?`}
            description="This action is permanent and cannot be undone."
            variant="danger"
            confirmButtonText="Delete"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await jobService.deleteJob(job.id);
                showSuccess(`Job #${job.jobRef ?? job.id} deleted successfully`);
                resetGlobalModalOuterProps();
                refetchJobs();
              } catch (error) {
                showError(extractErrorMessage(error, 'Failed to delete job'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [showSuccess, showError, refetchJobs, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const handleArchiveJob = useCallback(
    (job: JobTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'archiveJob',
        children: (
          <ConfirmationModal
            title="Archive Job"
            message={`Are you sure you want to archive Job #${job.id}?`}
            description="Archived jobs are removed from the active list."
            variant="default"
            confirmButtonText="Archive"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await jobService.archiveJob(job.id);
                showSuccess(`Job #${job.id} archived successfully`);
                resetGlobalModalOuterProps();
                refetchJobs();
              } catch (error) {
                showError(extractErrorMessage(error, 'Failed to archive job'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [showSuccess, showError, refetchJobs, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const handleBulkArchive = useCallback(() => {
    if (selectedJobIds.length === 0) {
      showError('No jobs selected to archive.');
      return;
    }

    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.SMALL,
      fieldName: 'bulkArchiveJobs',
      children: (
        <ConfirmationModal
          title="Archive All Marked Jobs"
          message={`Are you sure you want to archive ${selectedJobIds.length} job(s)?`}
          description="This will archive the selected jobs and remove them from the active list."
          variant="default"
          confirmButtonText="Archive"
          cancelButtonText="Cancel"
          onConfirm={async () => {
            try {
              await Promise.all(selectedJobIds.map((id) => jobService.archiveJob(Number(id))));
              showSuccess(`Successfully archived ${selectedJobIds.length} job(s)`);
              setSelectedJobIds([]);
              resetGlobalModalOuterProps();
              refetchJobs();
            } catch (error) {
              showError(extractErrorMessage(error, 'Failed to archive jobs'));
              resetGlobalModalOuterProps();
            }
          }}
          onCancel={() => resetGlobalModalOuterProps()}
        />
      ),
    });
  }, [selectedJobIds, refetchJobs, showSuccess, showError, setGlobalModalOuterProps, resetGlobalModalOuterProps]);

  const handleRestoreJob = useCallback(
    (job: JobTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'restoreJob',
        children: (
          <ConfirmationModal
            title="Restore Job"
            message={`Are you sure you want to restore Job #${job.jobRef ?? job.id}?`}
            description="This will restore the job back to the active list."
            variant="default"
            confirmButtonText="Restore"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await jobService.restoreJob(job.id);
                showSuccess(`Job #${job.jobRef ?? job.id} restored successfully`);
                resetGlobalModalOuterProps();
                refetchJobs();
              } catch (error) {
                showError(extractErrorMessage(error, 'Failed to restore job'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [showSuccess, showError, refetchJobs, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const handleDuplicateJob = useCallback(
    (job: JobTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'duplicateJob',
        children: (
          <ConfirmationModal
            title="Duplicate Job"
            message={`Are you sure you want to duplicate Job #${job.jobRef ?? job.id}?`}
            description="This will create a new job with the same template, client, customer, workflow, address, custom field values, assets, and assigned workers, but set to the initial status 'NEW'."
            variant="default"
            confirmButtonText="Duplicate"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                const res = await jobService.getJobById(job.id);
                const jobDetails = res.data;

                const mappedFieldValues: { [key: string]: any } = {};
                if (jobDetails.fieldValues) {
                  Object.entries(jobDetails.fieldValues).forEach(([key, fieldValueResponse]) => {
                    if (fieldValueResponse && typeof fieldValueResponse === 'object' && 'value' in fieldValueResponse) {
                      mappedFieldValues[key] = fieldValueResponse.value;
                    } else {
                      mappedFieldValues[key] = fieldValueResponse;
                    }
                  });
                }

                const duplicateRequest: JobCreateRequest = {
                  templateId: jobDetails.templateId!,
                  clientId: jobDetails.clientId,
                  customerId: jobDetails.customerId,
                  workflowId: jobDetails.workflowId,
                  assignedWorkerIds: jobDetails.assignedWorkerIds,
                  status: 'NEW',
                  fieldValues: mappedFieldValues,
                  assetIds: jobDetails.assetIds,
                  address: jobDetails.address ? {
                    street: jobDetails.address.street,
                    city: jobDetails.address.city,
                    state: jobDetails.address.state,
                    postalCode: jobDetails.address.postalCode,
                    country: jobDetails.address.country,
                    additionalInfo: jobDetails.address.additionalInfo,
                    latitude: jobDetails.address.latitude,
                    longitude: jobDetails.address.longitude,
                  } : undefined,
                };

                await jobService.createJob(duplicateRequest);
                showSuccess(`Job #${job.jobRef ?? job.id} duplicated successfully`);
                resetGlobalModalOuterProps();
                refetchJobs();
              } catch (error) {
                showError(extractErrorMessage(error, 'Failed to duplicate job'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [showSuccess, showError, refetchJobs, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const tableActions: ITableAction<JobTableRow>[] = useMemo(
    () => {
      if (viewTab === 'archived') {
        return [
          { id: 'restore', label: 'Restore', onClick: handleRestoreJob },
          { id: 'delete', label: 'Delete', onClick: handleDeleteJob, color: 'error' as const },
        ];
      }
      return [
        { id: 'edit', label: 'Edit', onClick: handleEditJob },
        { id: 'duplicate', label: 'Duplicate', onClick: handleDuplicateJob },
        { id: 'archive', label: 'Archive', onClick: handleArchiveJob, color: 'error' as const },
      ];
    },
    [handleEditJob, handleDuplicateJob, handleArchiveJob, handleDeleteJob, handleRestoreJob, viewTab]
  );

  const columns = useMemo(() => generateJobColumns(templateFields), [templateFields]);

  // Dropdown options for the filter panel (value = name, since API takes name strings)
  const templateOptions = useMemo(
    () => templates.map((t) => ({ label: t.name || '', value: t.name || '' })),
    [templates]
  );
  const customerOptions = useMemo(
    () => customers.map((c) => ({ label: c.name || '', value: c.name || '' })),
    [customers]
  );
  const clientOptions = useMemo(() => clients.map((c) => ({ label: c.name || '', value: c.name || '' })), [clients]);
  const workflowOptions = useMemo(
    () => workflows.map((w) => ({ label: w.name || '', value: w.name || '' })),
    [workflows]
  );

  // Active filter chips — archived chip shown instead of filter chips when in archived mode
  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onDelete: () => void }[] = [];

    if (searchQuery) {
      chips.push({
        key: 'search',
        label: `"${searchQuery}"`,
        onDelete: () => {
          setSearchInput('');
          setSearchQuery('');
          setSearchKey((k) => k + 1);
        },
      });
    }

    if (createdToday) {
      chips.push({
        key: 'created-today',
        label: 'Created today',
        onDelete: () => setCreatedToday(false),
      });
    }

    if (viewTab === 'archived') {
      chips.push({
        key: 'archived',
        label: 'Archived jobs',
        onDelete: () => setViewTab('active'),
      });
      return chips;
    }

    if (viewTab === 'completed') {
      chips.push({
        key: 'completed',
        label: 'Completed jobs',
        onDelete: () => setViewTab('active'),
      });
    }

    if (viewTab === 'cancelled') {
      chips.push({
        key: 'cancelled',
        label: 'Cancelled jobs',
        onDelete: () => setViewTab('active'),
      });
    }

    if (filters.status) {
      chips.push({
        key: 'status',
        label: `Status: ${JOB_STATUS_OPTIONS.find((o) => o.value === filters.status)?.label ?? filters.status}`,
        onDelete: () =>
          setFilters((prev) => {
            const next = { ...prev };
            delete next.status;
            return next;
          }),
      });
    }
    if (filters.templateName) {
      chips.push({
        key: 'templateName',
        label: `Template: ${filters.templateName}`,
        onDelete: () =>
          setFilters((prev) => {
            const next = { ...prev };
            delete next.templateName;
            return next;
          }),
      });
    }
    if (filters.customerName) {
      chips.push({
        key: 'customerName',
        label: `Customer: ${filters.customerName}`,
        onDelete: () =>
          setFilters((prev) => {
            const next = { ...prev };
            delete next.customerName;
            return next;
          }),
      });
    }
    if (filters.clientName) {
      chips.push({
        key: 'clientName',
        label: `Client: ${filters.clientName}`,
        onDelete: () =>
          setFilters((prev) => {
            const next = { ...prev };
            delete next.clientName;
            return next;
          }),
      });
    }
    if (filters.workflowName) {
      chips.push({
        key: 'workflowName',
        label: `Workflow: ${filters.workflowName}`,
        onDelete: () =>
          setFilters((prev) => {
            const next = { ...prev };
            delete next.workflowName;
            return next;
          }),
      });
    }
    return chips;
  }, [filters, searchQuery, viewTab, createdToday]);

  const clearAllFilters = useCallback(() => {
    setFilters({});
    setViewTab('active');
    setCreatedToday(false);
    setSearchInput('');
    setSearchQuery('');
    setSearchKey((k) => k + 1);
  }, []);

  // Badge count: one per active filter dimension + 1 if archived
  const activeBadgeCount = Object.keys(filters).length + (viewTab !== 'active' ? 1 : 0) + (createdToday ? 1 : 0);
  const hasActiveFilters = activeBadgeCount > 0;

  return (
    <PageWrapper
      title="All Jobs"
      description="Manage jobs, assign workers, and track progress."
      actions={[
        ...(selectedJobIds.length > 0
          ? [
              {
                label: 'Archive All Marked Jobs',
                onClick: handleBulkArchive,
                variant: 'outlined' as const,
                color: 'secondary' as const,
                disabled: viewTab === 'archived',
              },
            ]
          : []),
        { label: 'Create Job', onClick: handleAddJob, variant: 'contained', color: 'primary' },
      ]}
      headerExtra={
        <HeaderControls>
          <Search
            key={searchKey}
            value={searchInput}
            placeholder="Search jobs..."
            onChange={setSearchInput}
            onSearch={(v) => {
              setSearchInput(v);
              setSearchQuery(v);
            }}
            size="small"
          />
          <FilterButtonWrapper>
            <IconButton
              variant="outlined"
              color={hasActiveFilters ? 'primary' : 'secondary'}
              size="small"
              onClick={(e) => setFilterAnchorEl(e.currentTarget)}
              aria-label="Open filters"
            >
              <FilterTuneIcon />
            </IconButton>
            {hasActiveFilters && (
              <FilterCountBadge>
                <Badge variant="primary" size="small">
                  {activeBadgeCount}
                </Badge>
              </FilterCountBadge>
            )}
          </FilterButtonWrapper>
        </HeaderControls>
      }
    >
      {activeChips.length > 0 && (
        <ChipsRow>
          {activeChips.map((chip) => (
            <FilterChip key={chip.key} label={chip.label} onDelete={chip.onDelete} size="small" variant="outlined" />
          ))}
          {activeChips.length > 1 && <ClearAllChip label="Clear all" size="small" onClick={clearAllFilters} />}
        </ChipsRow>
      )}

      <Table<JobTableRow>
        columns={columns}
        data={jobs}
        selectable
        selectedRows={selectedJobIds}
        onSelectionChange={setSelectedJobIds}
        highlightedRowId={highlightedJobId}
        showActions
        customiseColumns={true}
        actions={tableActions}
        onRowClick={handleRowClick}
        loading={loading || loadingTemplates}
        emptyMessage={
          viewTab === 'archived'
            ? 'No archived jobs found.'
            : viewTab === 'completed'
              ? 'No completed jobs found.'
              : viewTab === 'cancelled'
                ? 'No cancelled jobs found.'
                : activeChips.length > 0
                  ? 'No jobs match the current filters.'
                  : 'No jobs found. Add your first job to get started.'
        }
        rowsPerPage={100}
        showPagination={true}
        showTopPagination={false}
        enableStickyLeft={true}
      />

      <JobFilterPanel
        anchorEl={filterAnchorEl}
        onClose={() => setFilterAnchorEl(null)}
        viewTab={viewTab}
        onChangeViewTab={setViewTab}
        currentFilters={filters}
        onApply={setFilters}
        templateOptions={templateOptions}
        customerOptions={customerOptions}
        clientOptions={clientOptions}
        workflowOptions={workflowOptions}
      />
      <CreateJobSheet
        open={jobSheet.open}
        jobId={jobSheet.jobId}
        onClose={() => setJobSheet({ open: false })}
        onSuccess={() => {
          setJobSheet({ open: false });
          refetchJobs();
        }}
      />
    </PageWrapper>
  );
};
