import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CircularProgress, Menu, MenuItem, useMediaQuery, useTheme } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
// import IconButton from '@mui/material/IconButton';
// import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
// import EditIcon from '@mui/icons-material/Edit';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import { NotFoundState } from '../../../../components/UI/NotFoundState';
import { isMissingRecordError } from '../../../../utils/httpStatus';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import { jobService, jobTemplateService, companyClientService, customerService } from '../../../../services/api';
import type {
  JobResponse,
  JobTemplateResponse,
  ClientResponse,
  CustomerResponse,
  JobTemplateFieldResponse,
} from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import * as S from '../../JobDetailsPage.styles';
import { JobWorkflowStages } from '../JobWorkflowStages/JobWorkflowStages';
import { JobDetailsSection } from '../JobDetailsSection/JobDetailsSection';
import { AdditionalInformationSection } from '../AdditionalInformationSection';
import { QuickActions } from '../QuickActions';
import { JobDocumentsTab } from '../JobDetailsTabs/tabs/JobDocumentsTab';
import { JobActivityLogTab } from '../JobDetailsTabs/tabs/JobActivityLogTab';
import { StepActivityTab } from '../JobDetailsTabs/tabs/StepActivityTab';
import { JobAssetsSection } from '../../../assets/components/JobAssetsSection/JobAssetsSection';
import { JobEstimateTab } from '../JobDetailsTabs/tabs/JobEstimateTab';
import { JobWorkLogsTab } from '../JobDetailsTabs/tabs/JobWorkLogsTab';
import { JobFormsTab } from '../JobDetailsTabs/tabs/JobFormsTab';
import { CustomerName, JobValue, Status, Progress, Created, OverviewContainer } from '../OverviewField';

const JOB_TABS = ['overview', 'activity-log', 'estimate', 'documents', 'step-activity', 'work-logs', 'assets', 'forms'];

/** The tab named in the address, or Overview for an old or unknown tab (e.g. the removed Complaints tab). */
const knownTab = (tab: string | null) => (tab && JOB_TABS.includes(tab) ? tab : 'overview');

export const JobDetailsView: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showError } = useSnackbar();

  const [job, setJob] = useState<JobResponse | null>(null);
  const [template, setTemplate] = useState<JobTemplateResponse | null>(null);
  const [templateFields, setTemplateFields] = useState<JobTemplateFieldResponse[]>([]);
  const [client, setClient] = useState<ClientResponse | null>(null);
  const [customer, setCustomer] = useState<CustomerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  // Why the job couldn't be shown: it isn't there, or loading it failed (so a retry may work)
  const [loadProblem, setLoadProblem] = useState<'missing' | 'failed' | null>(null);
  const [activeTab, setActiveTab] = useState<string>(() => knownTab(searchParams.get('tab')));
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const [tabMenuAnchor, setTabMenuAnchor] = useState<HTMLElement | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const updateTabArrows = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setCanScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  // On narrow screens the tab bar scrolls sideways: keep the selected tab visible
  // and show arrows so people can tell there are more tabs.
  useEffect(() => {
    const el = tabsRef.current;
    el?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    updateTabArrows();
    window.addEventListener('resize', updateTabArrows);
    return () => window.removeEventListener('resize', updateTabArrows);
  }, [activeTab, updateTabArrows]);

  const TAB_LIST = [
    { id: 'overview', label: 'Overview' },
    { id: 'activity-log', label: 'Activity Log' },
    { id: 'estimate', label: 'Estimate' },
    { id: 'documents', label: 'Documents' },
    { id: 'step-activity', label: 'Step Activity' },
    { id: 'work-logs', label: 'Work Logs' },
    { id: 'assets', label: 'Assets' },
    { id: 'forms', label: 'Forms' },
  ];
  const activeTabIndex = Math.max(
    0,
    TAB_LIST.findIndex((t) => t.id === activeTab)
  );

  const scrollTabs = (dir: 1 | -1) => {
    const el = tabsRef.current;
    el?.scrollBy?.({ left: dir * el.clientWidth * 0.6, behavior: 'smooth' });
  };
  const [workflowUpdateTrigger, setWorkflowUpdateTrigger] = useState(0);

  useEffect(() => {
    const tab = knownTab(searchParams.get('tab'));
    setActiveTab(tab);
  }, [searchParams]);

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', newTab);
        return next;
      },
      { replace: true }
    );
  };

  const handleWorkflowUpdate = useCallback(() => {
    setWorkflowUpdateTrigger((prev) => prev + 1);
  }, []);

  const fetchJobDetails = useCallback(async () => {
    if (!jobId) return;

    setLoading(true);
    setLoadProblem(null);

    // Fetch main job data. Only this call decides whether the job exists.
    let jobData: JobResponse;
    try {
      jobData = (await jobService.getJobById(Number(jobId))).data;
      setJob(jobData);
    } catch (error) {
      setJob(null);
      if (isMissingRecordError(error)) {
        setLoadProblem('missing');
      } else {
        console.error('Error fetching job:', error);
        setLoadProblem('failed');
      }
      setLoading(false);
      return;
    }

    try {

      // Fetch related data in parallel
      const promises = [];

      if (jobData.templateId) {
        promises.push(
          jobTemplateService.getTemplateWithFields(jobData.templateId).then((res) => {
            setTemplate(res.data.template || null);
            setTemplateFields(res.data.fields || []);
          })
        );
      }

      if (jobData.clientId) {
        promises.push(companyClientService.getClientById(jobData.clientId).then((res) => setClient(res.data)));
      }

      if (jobData.customerId) {
        promises.push(customerService.getCustomerById(jobData.customerId).then((res) => setCustomer(res.data)));
      }

      await Promise.all(promises);
    } catch (error) {
      console.error('Error fetching job details:', error);
      showError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  }, [jobId, showError]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

  const handleBackClick = () => {
    if (jobId) {
      localStorage.setItem('highlightJobId', jobId);
    }
    navigate('/company/jobs');
  };

  if (loading) {
    return (
      <PageWrapper title="" description="">
        <S.JobDetailsViewCenter>
          <CircularProgress />
        </S.JobDetailsViewCenter>
      </PageWrapper>
    );
  }

  if (!job) {
    return (
      <PageWrapper title="" description="">
        {loadProblem === 'failed' ? (
          <NotFoundState
            icon={<WorkOutlineRoundedIcon />}
            title="Couldn't load this job"
            message="Something went wrong while loading it. Check your connection and try again."
            documentTitle="Job not loaded"
            primaryAction={{ label: 'Try again', onClick: fetchJobDetails }}
            secondaryAction={{ label: 'Back to jobs', onClick: () => navigate('/company/jobs') }}
          />
        ) : (
          <NotFoundState
            icon={<WorkOutlineRoundedIcon />}
            title="This job doesn't exist"
            message="It may have been deleted, or the link you followed is wrong."
            documentTitle="Job not found"
            primaryAction={{ label: 'Back to jobs', onClick: () => navigate('/company/jobs') }}
          />
        )}
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="" description="">
      <S.ContentContainer>
        {/* Header */}
        <S.JobHeader>
          <S.JobHeaderLeft>
            <S.BackButton onClick={handleBackClick}>
              <ArrowBackIcon />
            </S.BackButton>
            <S.JobHeaderInfo>
              <S.JobHeaderTitle>{customer?.name || 'No Customer'}</S.JobHeaderTitle>
              <S.JobHeaderMeta>
                {job.id}-{template?.name || 'Mayday Resources'}
              </S.JobHeaderMeta>
            </S.JobHeaderInfo>
          </S.JobHeaderLeft>

          {/* <S.JobHeaderRight>
            <S.AssignedToSelector>
              <span className="label">Assigned to</span>
              <KeyboardArrowDownIcon fontSize="small" />
            </S.AssignedToSelector>
            <IconButton size="small">
              <EditIcon />
            </IconButton>
          </S.JobHeaderRight> */}
        </S.JobHeader>

        {/* Tabs Navigation */}
        {isPhone ? (
          <>
            <S.TabPicker
              type="button"
              aria-haspopup="menu"
              aria-expanded={Boolean(tabMenuAnchor)}
              onClick={(e) => setTabMenuAnchor(e.currentTarget)}
            >
              <span className="text">
                <span className="hint">
                  Tap to switch section · {activeTabIndex + 1} of {TAB_LIST.length}
                </span>
                <span className="label">{TAB_LIST[activeTabIndex].label}</span>
              </span>
              <span className="chevron">
                <KeyboardArrowDownIcon />
              </span>
            </S.TabPicker>
            <Menu
              anchorEl={tabMenuAnchor}
              open={Boolean(tabMenuAnchor)}
              onClose={() => setTabMenuAnchor(null)}
              slotProps={{ paper: { sx: { minWidth: 240, borderRadius: '14px', mt: 0.5 } } }}
            >
              {TAB_LIST.map((t) => (
                <MenuItem
                  key={t.id}
                  selected={t.id === activeTab}
                  onClick={() => {
                    handleTabChange(t.id);
                    setTabMenuAnchor(null);
                  }}
                  sx={{ minHeight: 46, fontWeight: t.id === activeTab ? 700 : 500, justifyContent: 'space-between' }}
                >
                  {t.label}
                  {t.id === activeTab && <CheckIcon fontSize="small" />}
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
        <S.TabsViewport>
        {canScroll.left && (
          <S.TabsScrollArrow side="left" type="button" aria-label="Scroll tabs left" onClick={() => scrollTabs(-1)}>
            <ChevronLeftIcon />
          </S.TabsScrollArrow>
        )}
        {canScroll.right && (
          <S.TabsScrollArrow side="right" type="button" aria-label="Scroll tabs right" onClick={() => scrollTabs(1)}>
            <ChevronRightIcon />
          </S.TabsScrollArrow>
        )}
        <S.TabsContainer ref={tabsRef} onScroll={updateTabArrows}>
          <S.TabButton active={activeTab === 'overview'} aria-current={activeTab === 'overview' ? 'page' : undefined} onClick={() => handleTabChange('overview')}>
            Overview
          </S.TabButton>
          <S.TabButton active={activeTab === 'activity-log'} aria-current={activeTab === 'activity-log' ? 'page' : undefined} onClick={() => handleTabChange('activity-log')}>
            Activity Log
          </S.TabButton>
          <S.TabButton active={activeTab === 'estimate'} aria-current={activeTab === 'estimate' ? 'page' : undefined} onClick={() => handleTabChange('estimate')}>
            Estimate
          </S.TabButton>
          {/* <S.TabButton active={activeTab === 'financials'} aria-current={activeTab === 'financials' ? 'page' : undefined} onClick={() => handleTabChange('financials')}>
            Financials
          </S.TabButton> */}
          <S.TabButton active={activeTab === 'documents'} aria-current={activeTab === 'documents' ? 'page' : undefined} onClick={() => handleTabChange('documents')}>
            Documents
          </S.TabButton>
          <S.TabButton active={activeTab === 'step-activity'} aria-current={activeTab === 'step-activity' ? 'page' : undefined} onClick={() => handleTabChange('step-activity')}>
            Step Activity
          </S.TabButton>
          <S.TabButton active={activeTab === 'work-logs'} aria-current={activeTab === 'work-logs' ? 'page' : undefined} onClick={() => handleTabChange('work-logs')}>
            Work Logs
          </S.TabButton>
          <S.TabButton active={activeTab === 'assets'} aria-current={activeTab === 'assets' ? 'page' : undefined} onClick={() => handleTabChange('assets')}>
            Assets
          </S.TabButton>
          {/* <S.TabButton active={activeTab === 'history'} aria-current={activeTab === 'history' ? 'page' : undefined} onClick={() => handleTabChange('history')}>
            History
          </S.TabButton> */}
          <S.TabButton active={activeTab === 'forms'} aria-current={activeTab === 'forms' ? 'page' : undefined} onClick={() => handleTabChange('forms')}>
            Forms
          </S.TabButton>
        </S.TabsContainer>
        </S.TabsViewport>
        )}

        {/* Overview Fields */}
        {activeTab === 'overview' && (
          <OverviewContainer>
            <CustomerName name={job.customerName || customer?.name} />
            <JobValue jobId={job.id!} workflowUpdateTrigger={workflowUpdateTrigger} />
            <Status status={job.status} />
            <Progress jobId={job.id!} workflowUpdateTrigger={workflowUpdateTrigger} />
            <Created createdAt={job.createdAt} />
          </OverviewContainer>
        )}

        {/* Main Content Layout */}
        <S.JobDetailsLayout fullWidth={activeTab !== 'overview'}>
          {/* Left Sidebar - Workflow (overview only) */}
          {activeTab === 'overview' && <JobWorkflowStages job={job} onStepUpdate={handleWorkflowUpdate} />}

          {/* Right Content - Details */}
          <S.MainContentPanel>
            {activeTab === 'documents' ? (
              <S.DetailsSection>
                <JobDocumentsTab job={job} />
              </S.DetailsSection>
            ) : activeTab === 'activity-log' ? (
              <S.DetailsSection>
                <JobActivityLogTab job={job} refreshTrigger={workflowUpdateTrigger} />
              </S.DetailsSection>
            ) : activeTab === 'step-activity' ? (
              <S.DetailsSection>
                <StepActivityTab job={job} />
              </S.DetailsSection>
            ) : activeTab === 'assets' ? (
              <S.DetailsSection>
                <JobAssetsSection jobId={job.id!} />
              </S.DetailsSection>
            ) : activeTab === 'work-logs' ? (
              <S.DetailsSection>
                <JobWorkLogsTab job={job} />
              </S.DetailsSection>
            ) : activeTab === 'estimate' ? (
              <S.DetailsSection>
                <JobEstimateTab job={job} />
              </S.DetailsSection>
            ) : activeTab === 'forms' ? (
              <S.DetailsSection>
                <JobFormsTab job={job} />
              </S.DetailsSection>
            ) : (
              <>
                {/* Job Details Section */}
                <JobDetailsSection
                  job={job}
                  client={client}
                  customer={customer}
                  template={template}
                  templateFields={templateFields}
                  title="Job Details"
                  onJobUpdate={(updatedJob) => setJob(updatedJob)}
                  onCustomerUpdate={(updatedCustomer) => setCustomer(updatedCustomer)}
                  onClientUpdate={(updatedClient) => setClient(updatedClient)}
                />

                {/* Additional Information Section - Description and Attachments */}
                <AdditionalInformationSection job={job} />

                {/* Quick Actions */}
                <QuickActions job={job} />
              </>
            )}
          </S.MainContentPanel>
        </S.JobDetailsLayout>
      </S.ContentContainer>
    </PageWrapper>
  );
};
