import { JobsApi, Configuration } from '../../../workflow-api';
import type {
  JobResponse,
  JobCreateRequest,
  JobUpdateRequest,
  PagedModelJobResponse,
  JobGetAllStatusEnum,
  Pageable,
  FormSubmissionResponse,
} from '../../../workflow-api';
import { env } from '../../config/env';
import { axiosInstance } from './axiosConfig';

export type { JobResponse, JobCreateRequest, JobUpdateRequest };

export interface JobFilters {
  search?: string;
  templateName?: string;
  customerName?: string;
  clientName?: string;
  workflowName?: string;
  status?: string;
}

function getJobApi(): JobsApi {
  const config = new Configuration({ basePath: env.apiBaseUrl });
  return new JobsApi(config, env.apiBaseUrl, axiosInstance);
}

/** The most the backend gives per page is 2,000 */
const MOST_AT_ONCE = 1000;
const PAGES_AT_ONCE = 4;
const OPEN_STATUSES = ['NEW', 'PENDING', 'IN_PROGRESS'];

/** A job added or changed while we read can come back twice, once from each request. */
const onceEach = (jobs: JobResponse[]) => [...new Map(jobs.map((job) => [job.id, job])).values()];

export const jobService = {
  async getAllJobs(
    filters?: JobFilters,
    pageable: Pageable = { page: 0, size: 1000, sort: ['createdAt,desc'] }
  ): Promise<{ data: JobResponse[]; totalPages: number }> {
    const res = await getJobApi().jobGetAll(
      pageable,
      filters?.search || undefined,
      filters?.customerName || undefined,
      filters?.clientName || undefined,
      filters?.workflowName || undefined,
      filters?.templateName || undefined,
      filters?.status as JobGetAllStatusEnum | undefined
    );
    const paged = res.data as unknown as PagedModelJobResponse;
    return { ...res, data: paged.content ?? [], totalPages: paged.page?.totalPages ?? 1 };
  },

  /** Every job that fits, from all pages, newest first. */
  async getEveryJob(filters?: JobFilters): Promise<JobResponse[]> {
    const read = (page: number) => jobService.getAllJobs(filters, { page, size: MOST_AT_ONCE, sort: ['createdAt,desc'] });
    const first = await read(0);
    const jobs = [...first.data];
    for (let page = 1; page < first.totalPages; page += PAGES_AT_ONCE) {
      const some = Array.from({ length: Math.min(PAGES_AT_ONCE, first.totalPages - page) }, (_, i) => read(page + i));
      jobs.push(...(await Promise.all(some)).flatMap(({ data }) => data));
    }
    return onceEach(jobs);
  },

  /** Jobs still to be done. Finished ones aren't downloaded, so this stays quick however old the company is. */
  async getOpenJobs(filters?: Omit<JobFilters, 'status'>): Promise<JobResponse[]> {
    const some = await Promise.all(OPEN_STATUSES.map((status) => jobService.getEveryJob({ ...filters, status })));
    return onceEach(some.flat()).sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  },
  async getArchivedJobs(): Promise<{ data: any[] }> {
    const res = await getJobApi().jobGetArchived();
    return { ...res, data: (res.data as any).content || res.data };
  },
  async getJobsByTemplate(templateId: number): Promise<{ data: any[] }> {
    const res = await getJobApi().jobGetJobsByTemplate(templateId);
    return { ...res, data: (res.data as any).content || res.data };
  },

  async getJobById(id: number) {
    return await getJobApi().jobGet(id);
  },

  async getJobForms(id: number): Promise<{ data: FormSubmissionResponse[] }> {
    const res = await getJobApi().jobGetJobForms(id);
    return { ...res, data: Array.isArray(res.data) ? res.data : [] };
  },

  async createJob(data: JobCreateRequest) {
    return await getJobApi().jobCreate(data);
  },

  async updateJob(id: number, data: JobUpdateRequest) {
    return await getJobApi().jobUpdate(id, data);
  },

  // PATCH (unlike updateJob's PUT) merges `fieldValues` by key on the backend
  // instead of replacing the whole map — use this for a single-field save so
  // the caller doesn't have to rebuild and resend every other custom field's
  // value just to change one.
  async patchJob(id: number, data: JobUpdateRequest) {
    return await getJobApi().jobPatch(id, data);
  },

  async archiveJob(id: number) {
    return await getJobApi().jobArchive(id);
  },

  async restoreJob(id: number) {
    return await getJobApi().jobUpdate(id, { archived: false });
  },

  async deleteJob(id: number) {
    return await getJobApi().jobDelete(id);
  },
};

export default jobService;
