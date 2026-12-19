import { queryOptions } from '@tanstack/react-query';
import {
  companyService,
  dashboardService,
  jobService,
  leaveService,
  notificationService,
  workerService,
  workerJobWorkflowService,
  workflowService,
} from './api';
import { getAiStatus } from './ai/aiApi';

/**
 * Shared query definitions. Components that need the same data must use the
 * same entry here so TanStack Query de-duplicates the request and shares the
 * cached result (e.g. the dashboard page and the Workfloow Event widget both
 * read `queries.jobStats()`).
 */
export const queries = {
  companyProfile: () =>
    queryOptions({
      queryKey: ['company', 'profile'],
      queryFn: async () => (await companyService.getProfile()).data,
    }),

  companyPosts: (size?: number) =>
    queryOptions({
      queryKey: ['company', 'posts', size],
      queryFn: async () => (await companyService.getPosts(undefined, size)).data ?? [],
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

  workflowEvents: (workflowId: number) =>
    queryOptions({
      queryKey: ['dashboard', 'workflow-events', workflowId],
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

  recentlyUpdatedJobs: (size: number) =>
    queryOptions({
      queryKey: ['jobs', 'recently-updated', size],
      queryFn: async () =>
        (await jobService.getAllJobs(undefined, { page: 0, size, sort: ['updatedAt,desc'] })).data,
    }),

  /** Newest jobs with one status, for the dashboard's jobs table. */
  jobsByStatus: (status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED', size: number) =>
    queryOptions({
      queryKey: ['jobs', 'by-status', status, size],
      queryFn: async () =>
        (await jobService.getAllJobs({ status }, { page: 0, size, sort: ['createdAt,desc'] })).data,
    }),

  /** Newest jobs of any status, used for the sidebar's "Today" card. */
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

  /** Leave requests waiting for a decision, for the sidebar count. */
  pendingLeaveRequestCount: () =>
    queryOptions({
      queryKey: ['leave', 'company', 'pending-count'],
      queryFn: async () =>
        (await leaveService.getCompanyLeaveRequests({ status: 'PENDING', size: 1 })).data.page?.totalElements ?? 0,
      staleTime: 60_000,
    }),

  newestInProgressJobs: (size: number) =>
    queryOptions({
      queryKey: ['jobs', 'newest-in-progress', size],
      queryFn: async () =>
        (await jobService.getAllJobs({ status: 'IN_PROGRESS' }, { page: 0, size, sort: ['createdAt,desc'] })).data,
    }),

  workflows: () =>
    queryOptions({
      queryKey: ['workflows', 'list'],
      queryFn: async () => {
        const res = await workflowService.getAllWorkflows();
        return Array.isArray(res.data) ? res.data : [];
      },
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
