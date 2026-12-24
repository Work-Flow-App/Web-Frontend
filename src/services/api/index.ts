export type { ApiResponse } from './client';

export type { AuthResponse } from './auth';

export { workerService } from './worker';
export type {
  WorkerResponse,
  WorkerWeeklyHoursResponse,
  WorkerCreateRequest,
  WorkerInvitationStatus
} from './worker';

export { companyService } from './company';
export {
  CompanyUploadDocumentTypeEnum
} from '../../../workflow-api';
export type {
  CompanyProfileResponse,
  CompanyProfileUpdateRequest,
  CompanyDocumentResponse,
  CompanyPostResponse,
  CompanyPostGroupResponse,
  PublicCompanyProfileResponse
} from './company';

export { companyClientService } from './companyClient';
export type { ClientResponse, ClientCreateRequest } from './companyClient';

export { customerService } from './customer';
export type { CustomerResponse, CustomerCreateRequest } from './customer';

export { jobTemplateService } from './jobTemplate';
export type { JobTemplateResponse, JobTemplateFieldResponse, JobTemplateFieldCreateRequest } from './jobTemplate';

export { jobService } from './job';
export type { JobResponse, JobCreateRequest, JobUpdateRequest, JobFilters } from './job';

export { assetService, AssetAssignmentCreateRequestExplicitLocationTypeEnum } from './asset';
export type {
  AssetResponse,
  AssetAssignmentResponse,
  AssetAttachmentDto,
  AddressRequest,
  AddressResponse
} from './asset';

export { assetGroupService } from './assetGroup';
export type { AssetGroupResponse } from './assetGroup';

export { workflowService } from './workflow';
export type {
  WorkflowResponse,
  WorkflowStepResponse,
  WorkflowWithStepsResponse,
  WorkflowBulkUpdateRequest,
} from './workflow';

export { jobWorkflowService } from './jobWorkflow';
export type {
  JobWorkflowResponse,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
} from './jobWorkflow';

export { workerJobWorkflowService, WorkerJobWorkflowUploadAttachmentTypeEnum } from './workerJobWorkflow';
export type { WorkerAssignedStepResponse } from './workerJobWorkflow';

export { stepActivityService, UploadAttachmentTypeEnum } from './stepActivity';
export type {
  StepCommentResponse,
  StepTimelineItemResponse,
  StepActivityResponse,
  StepAttachmentResponse,
} from './stepActivity';

export { estimateService, LineItemStatusUpdateRequestStatusEnum } from './estimate';
export type {
  EstimateResponse,
  EstimateLineItemResponse,
  LineItemCreateRequest,
  LineItemUpdateRequest,
  InvoiceResponse,
  EstimateDocumentResponse
} from './estimate';

export { dashboardService } from './dashboard';
export type {
  DashboardPreferencesResponse,
  DashboardPreferencesUpdateRequest,
  JobLocationResponse,
  QuickActionPreference,
  RecentWorkflowActivityResponse,
  WidgetPreference,
  WorkflowEventJobResponse,
  WorkflowEventsResponse,
} from './dashboard';

export { lineItemService } from './lineItem';
export type { LineItemResponse } from './lineItem';

export { visitLogService } from './visitLog';
export type {
  StepVisitLogResponse
} from './visitLog';

export type { User } from '../../types/auth';

export { certificateService, CertificateType, CERTIFICATE_TYPE_OPTIONS } from './certificate';
export type {
  CertificateResponse,
  ExpiringCertificateResponse,
} from './certificate';

export { notificationService } from './notification';
export type {
  NotificationPreferenceResponse,
  NotificationPreferencesUpdateRequest,
} from './notification';

export { leaveService, LeaveType, LEAVE_TYPE_OPTIONS, LeaveStatus, LEAVE_STATUS_OPTIONS } from './leave';
export type {
  LeaveRequestResponse,
  LeaveCalendarEntry
} from './leave';

export {
  formService,
  FormFieldDtoTypeEnum,
  FormFieldDtoRoleTargetEnum,
  FORM_FIELD_TYPE_OPTIONS
} from './form';
export type {
  FormTemplateRequest,
  FormFieldDto,
  FormFieldValueDto,
  FormFieldValueResponse,
  FormSubmissionResponse
} from './form';
