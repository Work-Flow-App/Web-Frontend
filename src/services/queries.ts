import { queryOptions } from '@tanstack/react-query';
import {
  companyClientService,
  companyService,
  customerService,
  estimateService,
  formService,
  dashboardService,
  jobService,
  jobTemplateService,
  jobWorkflowService,
  leaveService,
  lineItemService,
  notificationService,
  stepActivityService,
  visitLogService,
  workerService,
  workerJobWorkflowService,
  workflowService,
} from './api';
import { assetService } from './api/asset';
import { certificateService } from './api/certificate';
import { companyMemberService } from './api/companyMember';
import { assetGroupService } from './api/assetGroup';
import type { JobResponse } from './api';
import type { AssetAssignmentResponse } from './api/asset';
import { getAiStatus } from './ai/aiApi';
import { fewAtATime } from '../utils/fewAtATime';
import { httpStatusOf, isMissingRecordError } from '../utils/httpStatus';

const HOLDERS_AT_ONCE = 8;
/** Any change made here asks again at once, whatever this says */
const HOLDER_FRESH = 60_000;

const newestFirst = <T extends { createdAt?: string }>(data: T[] | undefined): T[] =>
  (Array.isArray(data) ? data : [])
    .slice()
    .sort((a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0));

/**
 * Shared query definitions. Components that need the same data must use the
 * same entry here so TanStack Query de-duplicates the request and shares the
 * cached result (e.g. the dashboard page and the Workfloow Event widget both
 * read `queries.jobStats()`).
 */
/** More case studies than anyone has; the server gives 20 otherwise */
export const EVERY_POST = 200;

export const queries = {
  companyProfile: () =>
    queryOptions({
      queryKey: ['company', 'profile'],
      queryFn: async () => (await companyService.getProfile()).data,
    }),

  customers: () =>
    queryOptions({
      queryKey: ['customers', 'list'],
      queryFn: async () => (await customerService.getAllCustomers()).data ?? [],
    }),

  /** One customer, for the form that changes them. Never remembered: an old copy would be saved over someone else's change. */
  customer: (id: number) =>
    queryOptions({
      queryKey: ['customers', 'detail', id],
      queryFn: async () => (await customerService.getCustomerById(id)).data,
      staleTime: 0,
      gcTime: 0,
      refetchOnWindowFocus: false,
    }),

  clients: () =>
    queryOptions({
      queryKey: ['clients', 'list'],
      queryFn: async () => (await companyClientService.getAllClients()).data ?? [],
    }),

  // Estimate data is money, and customers and teammates change it from elsewhere, so it is
  // checked again each time the tab opens (staleTime 0) while the cached copy shows at once.
  /** A job's estimate (line items and totals). */
  estimateByJob: (jobId: number) =>
    queryOptions({
      queryKey: ['estimates', 'job', jobId],
      queryFn: async () => (await estimateService.getByJobId(jobId)).data,
      staleTime: 0,
    }),

  /** Invoices made from an estimate, newest first. */
  estimateInvoices: (estimateId: number) =>
    queryOptions({
      queryKey: ['estimates', estimateId, 'invoices'],
      queryFn: async () => newestFirst((await estimateService.listInvoicesForEstimate(estimateId)).data),
      staleTime: 0,
    }),

  /** Every invoice of the company. */
  invoices: () =>
    queryOptions({
      queryKey: ['estimates', 'invoices', 'all'],
      queryFn: async () => (await estimateService.listInvoices()).data ?? [],
      staleTime: 60_000,
    }),

  /** The company's saved items and prices. */
  priceList: () =>
    queryOptions({
      queryKey: ['line-items', 'list'],
      queryFn: async () => (await lineItemService.getAll()).data ?? [],
      staleTime: 60_000,
    }),

  /** Estimate PDFs made from an estimate, newest first. */
  estimateDocuments: (estimateId: number) =>
    queryOptions({
      queryKey: ['estimates', estimateId, 'documents'],
      queryFn: async () => newestFirst((await estimateService.listEstimateDocuments(estimateId)).data),
      staleTime: 0,
    }),

  // Workers change a job's steps from their phones, so these are checked again each time they
  // are shown (staleTime 0), with the cached copy on screen meanwhile.
  /** A job's workflow with its steps, or null when the job has no workflow yet. */
  jobWorkflow: (jobId: number) =>
    queryOptions({
      queryKey: ['jobs', jobId, 'workflow'],
      queryFn: async () => {
        try {
          return (await jobWorkflowService.getJobWorkflowByJobId(jobId)).data;
        } catch (error) {
          // 409: the workflow hasn't been started for this job
          if (isMissingRecordError(error) || httpStatusOf(error) === 409) return null;
          throw error;
        }
      },
      staleTime: 0,
    }),

  /** Every job's steps in one request. For lists: one request per job is too many. */
  allJobWorkflows: () =>
    queryOptions({
      queryKey: ['jobs', 'all-workflows'],
      queryFn: async () => (await jobWorkflowService.getAllJobWorkflows()).data ?? [],
      staleTime: 0,
      gcTime: 60_000,
    }),

  /** Files and photos on a step. */
  stepAttachments: (stepId: number) =>
    queryOptions({
      queryKey: ['steps', stepId, 'attachments'],
      queryFn: async () => (await stepActivityService.getAttachments(stepId)).data ?? [],
      staleTime: 0,
    }),

  /** Comments on a step, notes and complaints included. */
  stepComments: (stepId: number) =>
    queryOptions({
      queryKey: ['steps', stepId, 'comments'],
      queryFn: async () => (await stepActivityService.getComments(stepId)).data ?? [],
      staleTime: 0,
    }),

  /** Messages and files on a step, together, for the Messages tab. */
  stepTimeline: (stepId: number) =>
    queryOptions({
      queryKey: ['steps', stepId, 'timeline'],
      queryFn: async () => (await stepActivityService.getDiscussionTimeline(stepId)).data ?? [],
      staleTime: 0,
    }),

  /** Everything that happened on a step, for the activity log. */
  stepActivity: (stepId: number) =>
    queryOptions({
      queryKey: ['steps', stepId, 'activity'],
      queryFn: async () => (await stepActivityService.getTimeline(stepId)).data ?? [],
      staleTime: 0,
    }),

  /** Hours the workers logged on a step. */
  stepVisitLogs: (stepId: number) =>
    queryOptions({
      queryKey: ['steps', stepId, 'visit-logs'],
      queryFn: async () => (await visitLogService.getVisitLogs(stepId)).data,
      staleTime: 0,
    }),

  /** The office team. The app reads it at the start to know what you may do, so other places get it for free. */
  members: () =>
    queryOptions({
      queryKey: ['company', 'members'],
      queryFn: async () => (await companyMemberService.getMembers()).data ?? [],
      staleTime: 60_000,
    }),

  /** Invitations to the office team that were sent. */
  invitations: () =>
    queryOptions({
      queryKey: ['company', 'invitations'],
      queryFn: async () => (await companyMemberService.getInvitations()).data ?? [],
      staleTime: 0,
    }),

  /** Every worker in the company. */
  workers: () =>
    queryOptions({
      queryKey: ['workers', 'list'],
      queryFn: async () => (await workerService.getAllWorkers()).data ?? [],
      staleTime: 60_000,
    }),

  /** The company's forms, older versions included (those are marked archived). */
  formTemplates: () =>
    queryOptions({
      queryKey: ['forms', 'templates'],
      queryFn: async () => (await formService.getAllTemplates()).data ?? [],
      staleTime: 0,
    }),

  /** Every form sent, being filled in or finished, with its answers. Workers change these from their phones. */
  formSubmissions: () =>
    queryOptions({
      queryKey: ['forms', 'submissions'],
      queryFn: async () => (await formService.getAllSubmissions()).data ?? [],
      staleTime: 0,
    }),

  /** One job's forms. Refreshed together with the full list above. */
  jobForms: (jobId: number) =>
    queryOptions({
      queryKey: ['forms', 'submissions', 'job', jobId],
      queryFn: async () => (await jobService.getJobForms(jobId)).data ?? [],
      staleTime: 0,
    }),

  /** Plan usage (jobs, seats, storage) for the signed-in company. */
  usage: () =>
    queryOptions({
      queryKey: ['company', 'usage'],
      queryFn: async () => (await companyService.getUsage()).data,
    }),

  /** Every asset that isn't archived, from all pages */
  activeAssets: () =>
    queryOptions({
      queryKey: ['company', 'assets', 'active'],
      queryFn: async () => (await assetService.getAllAssetPages()).data,
    }),

  /** Particular jobs, for the ones that are too old to be in a list of the newest. */
  jobsById: (jobIds: number[]) =>
    queryOptions({
      queryKey: ['jobs', 'by-id', jobIds],
      queryFn: async () => {
        const found = await fewAtATime(jobIds, (id) => jobService.getJobById(id).then(({ data }) => data, () => null));
        return found.filter((job) => job !== null);
      },
      staleTime: 60_000,
    }),

  // Everything about equipment sits under ['company', 'assets'], so one change refreshes it all
  assetGroups: () =>
    queryOptions({
      queryKey: ['company', 'assets', 'groups'],
      queryFn: async () => (await assetGroupService.getAllAssetGroups()).data.content ?? [],
    }),

  /**
   * Who has each of these tools. The list endpoint doesn't say, so each tool's history is read,
   * a few at a time.
   */
  assetHolders: (assetIds: number[]) =>
    queryOptions({
      queryKey: ['company', 'assets', 'holders', assetIds],
      queryFn: async ({ client }) => {
        const holders: AssetAssignmentResponse[] = [];
        for (let start = 0; start < assetIds.length; start += HOLDERS_AT_ONCE) {
          const some = assetIds.slice(start, start + HOLDERS_AT_ONCE);
          const histories = await Promise.all(some.map((id) => client.fetchQuery({ ...queries.assetHistory(id), staleTime: HOLDER_FRESH })));
          holders.push(...histories.flatMap((history) => history.find((assignment) => !assignment.returnedAt) ?? []));
        }
        return holders;
      },
      staleTime: 0,
    }),

  asset: (assetId: number) =>
    queryOptions({
      queryKey: ['company', 'assets', 'one', assetId],
      queryFn: async () => (await assetService.getAssetById(assetId)).data,
      staleTime: 0,
    }),

  /** Everyone who had a tool, newest first. */
  assetHistory: (assetId: number) =>
    queryOptions({
      queryKey: ['company', 'assets', 'history', assetId],
      queryFn: async () =>
        [...((await assetService.getAssetHistory(assetId)).data ?? [])].sort((a, b) => (b.assignedAt ?? '').localeCompare(a.assignedAt ?? '')),
      staleTime: 0,
    }),

  /** Every tool a job has now or had before. */
  jobTools: (jobId: number) =>
    queryOptions({
      queryKey: ['company', 'assets', 'job', jobId],
      queryFn: async () => (await assetService.getJobAssignments(jobId)).data ?? [],
      staleTime: 0,
    }),

  /** How many tools are here and out, and what they are worth. */
  assetStatistics: () =>
    queryOptions({
      queryKey: ['company', 'assets', 'statistics'],
      queryFn: async () => (await assetService.getStatistics()).data,
      staleTime: 60_000,
    }),

  archivedAssets: () =>
    queryOptions({
      queryKey: ['company', 'assets', 'archived'],
      queryFn: async () => (await assetService.getAllAssetPages({ archived: true })).data,
    }),

  /** The kinds of work that case studies are sorted in. */
  postGroups: () =>
    queryOptions({
      queryKey: ['company', 'post-groups'],
      queryFn: async () => (await companyService.getPostGroups()).data ?? [],
    }),

  companyPosts: (size?: number) =>
    queryOptions({
      queryKey: ['company', 'posts', size],
      queryFn: async () => (await companyService.getPosts(undefined, size)).data ?? [],
    }),

  /** The company's own certificates, licences and insurance. */
  /** What a customer sees without logging in */
  publicProfile: (publicId: string) =>
    queryOptions({
      queryKey: ['public', publicId, 'profile'],
      queryFn: async () => (await companyService.getPublicProfile(publicId)).data,
      refetchOnWindowFocus: false,
    }),
  publicPosts: (publicId: string) =>
    queryOptions({
      queryKey: ['public', publicId, 'posts'],
      queryFn: async () => (await companyService.getPublicPosts(publicId)).data ?? [],
      refetchOnWindowFocus: false,
    }),
  publicDocuments: (publicId: string) =>
    queryOptions({
      queryKey: ['public', publicId, 'documents'],
      queryFn: async () => (await companyService.getPublicDocuments(publicId)).data ?? [],
      refetchOnWindowFocus: false,
    }),

  companyDocuments: () =>
    queryOptions({
      queryKey: ['company', 'documents'],
      queryFn: async () => (await companyService.getDocuments()).data ?? [],
    }),

  financialSummary: () =>
    queryOptions({
      queryKey: ['dashboard', 'financial-summary'],
      queryFn: async () => (await dashboardService.getFinancialSummary()).data,
    }),

  jobStats: () =>
    queryOptions({
      queryKey: ['dashboard', 'job-stats'],
      queryFn: async () => (await dashboardService.getJobStats()).data,
    }),

  recentWorkflowActivity: (limit: number) =>
    queryOptions({
      queryKey: ['dashboard', 'recent-workflow-activity', limit],
      queryFn: async () => (await dashboardService.getRecentWorkflowActivity(limit)).data ?? [],
    }),

  jobLocations: () =>
    queryOptions({
      queryKey: ['dashboard', 'job-locations'],
      queryFn: async () => (await dashboardService.getJobLocations()).data ?? [],
    }),

  /** The jobs at each stage of a workflow. Without an id the server picks the person's default one. */
  workflowEvents: (workflowId?: number) =>
    queryOptions({
      queryKey: ['dashboard', 'workflow-events', workflowId ?? 'default'],
      queryFn: async () => (await dashboardService.getWorkflowEvents(workflowId)).data,
    }),

  dashboardPreferences: () =>
    queryOptions({
      queryKey: ['dashboard', 'preferences'],
      queryFn: async () => (await dashboardService.getPreferences()).data,
    }),

  notificationPreferences: () =>
    queryOptions({
      queryKey: ['notifications', 'preferences'],
      queryFn: async () => (await notificationService.getPreferences()).data ?? [],
    }),

  /** Newest jobs of any status, used by the dashboard and the sidebar's "Today" card. */
  newestJobs: (size: number) =>
    queryOptions({
      queryKey: ['jobs', 'newest', size],
      queryFn: async () =>
        (await jobService.getAllJobs(undefined, { page: 0, size, sort: ['createdAt,desc'] })).data,
      staleTime: 60_000,
    }),

  /** Invitations still waiting to be accepted, for the sidebar count. */
  pendingInvitationCount: () =>
    queryOptions({
      queryKey: ['workers', 'invitations', 'pending-count'],
      queryFn: async () => (await workerService.getWorkerInvitations()).filter((i) => i.status === 'PENDING').length,
      staleTime: 60_000,
    }),

  /** The newest leave requests, answered or not. */
  leaveRequests: () =>
    queryOptions({
      queryKey: ['leave', 'company', 'newest'],
      queryFn: async () => (await leaveService.getCompanyLeaveRequests({ size: 100 })).data.content ?? [],
      staleTime: 60_000,
    }),

  /** Workers' certificates that end within a month. */
  expiringCertificates: () =>
    queryOptions({
      queryKey: ['certificates', 'expiring'],
      queryFn: async () => (await certificateService.getExpiringCertificates()).data ?? [],
      staleTime: 60_000,
    }),

  /** Leave requests waiting for a decision, for the sidebar count. */
  pendingLeaveRequestCount: () =>
    queryOptions({
      queryKey: ['leave', 'company', 'pending-count'],
      queryFn: async () =>
        (await leaveService.getCompanyLeaveRequests({ status: 'PENDING', size: 1 })).data.page?.totalElements ?? 0,
      staleTime: 60_000,
    }),

  /** Everything under one tab of the jobs list, newest first. The API can't search archived jobs. */
  jobList: (tab: 'active' | 'completed' | 'cancelled' | 'archived', search?: string) =>
    queryOptions({
      queryKey: ['jobs', 'all', tab, search ?? ''],
      queryFn: async (): Promise<JobResponse[]> => {
        if (tab === 'archived') return (await jobService.getArchivedJobs()).data ?? [];
        const filters = search ? { search } : {};
        if (tab === 'active') return jobService.getOpenJobs(filters);
        return jobService.getEveryJob({ ...filters, status: tab === 'completed' ? 'COMPLETED' : 'CANCELLED' });
      },
      staleTime: 0,
    }),

  /** Every job that isn't archived, whatever its status, in as few requests as the API allows. For looking things up. */
  jobsNotArchived: () =>
    queryOptions({
      queryKey: ['jobs', 'all', 'not-archived'],
      queryFn: () => jobService.getEveryJob(),
      staleTime: 60_000,
    }),

  /** One job for the page that changes it. Like workflowToEdit, it starts from the newest and then stays put. */
  jobToEdit: (jobId: number) =>
    queryOptions({
      queryKey: ['jobs', 'edit', jobId],
      queryFn: async () => (await jobService.getJobById(jobId)).data,
      staleTime: Infinity,
      gcTime: 0,
    }),

  /** The newest job of one customer, for "same as last time". Names can be alike, so the id is checked too. */
  customerLastJob: (customerId: number, name: string) =>
    queryOptions({
      queryKey: ['jobs', 'last-of-customer', customerId],
      queryFn: async () => {
        const { data } = await jobService.getAllJobs({ customerName: name }, { page: 0, size: 20, sort: ['createdAt,desc'] });
        return data.find((job) => job.customerId === customerId) ?? null;
      },
    }),

  /** The company's job forms. The API calls them job templates. */
  jobTemplates: () =>
    queryOptions({
      queryKey: ['job-templates', 'list'],
      queryFn: async () => (await jobTemplateService.getAllTemplates()).data ?? [],
    }),

  jobTemplateFields: (templateId: number) =>
    queryOptions({
      queryKey: ['job-templates', templateId, 'fields'],
      queryFn: async () => (await jobTemplateService.getTemplateFields(templateId)).data ?? [],
    }),

  workflows: () =>
    queryOptions({
      queryKey: ['workflows', 'list'],
      queryFn: async () => {
        const res = await workflowService.getAllWorkflows();
        return Array.isArray(res.data) ? res.data : [];
      },
    }),

  /** The steps of every workflow in one request */
  workflowSteps: () =>
    queryOptions({
      queryKey: ['workflows', 'steps'],
      queryFn: async () => (await workflowService.getAllSteps()).data ?? [],
    }),

  /**
   * One workflow with its steps, for the page that edits it. That page keeps its own copy while
   * someone works on it, so it must start from the newest and never from an old cached one.
   */
  workflowToEdit: (id: number) =>
    queryOptions({
      queryKey: ['workflows', 'edit', id],
      queryFn: async () => (await workflowService.getWorkflowWithSteps(id)).data,
      staleTime: Infinity,
      gcTime: 0,
    }),

  /** Whether AI features are on. Changes only when the backend is redeployed, so it's cached for the session. */
  aiStatus: () =>
    queryOptions({
      queryKey: ['ai', 'status'],
      queryFn: getAiStatus,
      staleTime: Infinity,
      retry: 1,
    }),

  myAssignedSteps: () =>
    queryOptions({
      queryKey: ['worker', 'assigned-steps'],
      queryFn: async () => (await workerJobWorkflowService.getMyAssignedSteps()).data ?? [],
    }),
};
