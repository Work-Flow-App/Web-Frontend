import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CircularProgress, useMediaQuery, useTheme } from '@mui/material';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import { NotFoundState } from '../../../../components/UI/NotFoundState';
import { isMissingRecordError } from '../../../../utils/httpStatus';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import { jobService, jobTemplateService, companyClientService, customerService } from '../../../../services/api';
import type {
  JobResponse,
  JobUpdateRequest,
  JobTemplateResponse,
  ClientResponse,
  CustomerResponse,
  JobTemplateFieldResponse,
} from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import * as S from '../../JobDetailsPage.styles';
import { JobHeader, JobOverview, JobPage, type JobTab } from '../JobOverview';
import { JobDocumentsTab } from '../JobDetailsTabs/tabs/JobDocumentsTab';
import { JobEstimate } from '../JobEstimate';
import { JobForms } from '../JobForms';
import { JobLog } from '../JobLog';
import { JobMessages } from '../JobMessages';
import { JobHours } from '../JobHours';
import { JobTools } from '../JobTools';

// The ids are in saved links and notifications, so they stay as they were
const JOB_TABS: JobTab[] = [
  { id: 'overview', label: 'Steps' },
  { id: 'step-activity', label: 'Messages' },
  { id: 'work-logs', label: 'Hours' },
  { id: 'estimate', label: 'Estimate' },
  { id: 'activity-log', label: 'Activity log' },
  { id: 'documents', label: 'Documents' },
  { id: 'forms', label: 'Forms' },
  { id: 'assets', label: 'Equipment' },
];

/** The tab named in the address, or the steps for an old or unknown tab (e.g. the removed Complaints tab). */
const knownTab = (tab: string | null) => (JOB_TABS.some((t) => t.id === tab) ? tab! : 'overview');

export const JobDetailsView: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showSuccess, showError } = useSnackbar();

  const [job, setJob] = useState<JobResponse | null>(null);
  const [template, setTemplate] = useState<JobTemplateResponse | null>(null);
  const [templateFields, setTemplateFields] = useState<JobTemplateFieldResponse[]>([]);
  const [client, setClient] = useState<ClientResponse | null>(null);
  const [customer, setCustomer] = useState<CustomerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  // Why the job couldn't be shown: it isn't there, or loading it failed (so a retry may work)
  const [loadProblem, setLoadProblem] = useState<'missing' | 'failed' | null>(null);
  const [activeTab, setActiveTab] = useState<string>(() => knownTab(searchParams.get('tab')));
  const [savingStatus, setSavingStatus] = useState(false);
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));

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
      <JobPage>
        <S.JobDetailsViewCenter>
          <CircularProgress />
        </S.JobDetailsViewCenter>
      </JobPage>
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

  const saveStatus = async (status: NonNullable<JobUpdateRequest['status']>) => {
    if (!job.id) return;
    setSavingStatus(true);
    try {
      setJob((await jobService.patchJob(job.id, { status })).data);
      showSuccess('Job status saved');
    } catch (error) {
      showError(extractErrorMessage(error, "The status didn't save. Try again."));
    } finally {
      setSavingStatus(false);
    }
  };

  const section = () => {
    switch (activeTab) {
      case 'documents':
        return <JobDocumentsTab job={job} />;
      default:
        return null;
    }
  };

  // A phone has room for two tabs, so Hours waits under "More" there
  const onShow = phone ? 2 : 3;

  return (
    <JobPage>
      <JobHeader
        job={job}
        templateName={template?.name || job.templateName}
        tabs={JOB_TABS.slice(0, onShow)}
        moreTabs={JOB_TABS.slice(onShow)}
        activeTab={activeTab}
        savingStatus={savingStatus}
        onTab={handleTabChange}
        onBack={handleBackClick}
        onStatus={saveStatus}
      />
      {activeTab === 'overview' ? (
        <JobOverview
          job={job}
          customer={customer}
          client={client}
          template={template}
          templateFields={templateFields}
          savingStatus={savingStatus}
          onJobUpdate={setJob}
          onCustomerUpdate={setCustomer}
          onClientUpdate={setClient}
          onCompleteJob={() => saveStatus('COMPLETED')}
          onOpenTab={handleTabChange}
        />
      ) : activeTab === 'step-activity' ? (
        <JobMessages job={job} />
      ) : activeTab === 'work-logs' ? (
        <JobHours job={job} />
      ) : activeTab === 'estimate' ? (
        <JobEstimate job={job} customer={customer} client={client} />
      ) : activeTab === 'activity-log' ? (
        <JobLog job={job} />
      ) : activeTab === 'forms' ? (
        <JobForms job={job} />
      ) : activeTab === 'assets' ? (
        <JobTools job={job} />
      ) : (
        <S.DetailsSection>{section()}</S.DetailsSection>
      )}
    </JobPage>
  );
};
