import { queryOptions } from '@tanstack/react-query';
import {
  companyMemberService,
  companyService,
  dashboardService,
  jobService,
  notificationService,
  workerJobWorkflowService,
  workerService,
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

  companyDashboard: () =>
    queryOptions({
      queryKey: ['company', 'dashboard'],
      queryFn: async () => (await companyService.getDashboard()).data,
    }),

  companyUsage: () =>
    queryOptions({
      queryKey: ['company', 'usage'],
      queryFn: async () => (await companyService.getUsage()).data,
    }),

  companyMembers: () =>
    queryOptions({
      queryKey: ['company', 'members'],
      queryFn: async () => {
        const res = await companyMemberService.getMembers();
        return Array.isArray(res.data) ? res.data : [];
      },
    }),

  companyInvitations: () =>
    queryOptions({
      queryKey: ['company', 'invitations'],
      queryFn: async () => {
        const res = await companyMemberService.getInvitations();
        return Array.isArray(res.data) ? res.data : [];
      },
    }),

  workers: () =>
    queryOptions({
      queryKey: ['workers', 'list'],
      queryFn: async () => {
        const res = await workerService.getAllWorkers();
        return Array.isArray(res.data) ? res.data : [];
      },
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
