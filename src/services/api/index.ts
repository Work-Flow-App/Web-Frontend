/**
 * API Services
 * Central export for all API service modules
 */

export { apiClient } from './client';
export type { ApiResponse, ApiError } from './client';

export { authService } from './auth';
export type { SignupRequest, LoginRequest, AuthResponse } from './auth';

export { workerService } from './worker';
export type {
  WorkerResponse,
  WorkerProfileResponse,
  WorkerWeeklyHoursResponse,
  WorkerCreateRequest,
  WorkerUpdateRequest,
  WorkerInviteResponse,
  WorkerInvitationRequest,
  WorkerInvitationResponse,
  WorkerInvitationStatus,
  WorkerSignupRequest,
  WorkerSignupResponse
} from './worker';

export { companyService } from './company';
export {
  CompanyDocumentResponseTypeEnum,
  CompanyUploadDocumentTypeEnum,
  CompanyUpdateDocumentTypeEnum,
} from '../../../workflow-api';
export type {
  CompanyProfileResponse,
  CompanyProfileUpdateRequest,
  CompanyDashboardResponse,
  CompanyDocumentResponse,
  CompanyPostResponse,
  CompanyPostCreateRequest,
  CompanyPostUpdateRequest,
  CompanyPostAttachmentResponse,
  CompanyPostGroupRequest,
  CompanyPostGroupResponse,
  CompanyDocumentUploadPayload,
  CompanyDocumentUpdatePayload,
  PublicCompanyProfileResponse,
  UsageSummaryResponse,
} from './company';

export { companyClientService } from './companyClient';
export type { ClientResponse, ClientCreateRequest, ClientUpdateRequest } from './companyClient';

export { customerService } from './customer';
export type { CustomerResponse, CustomerCreateRequest, CustomerUpdateRequest } from './customer';

export { jobTemplateService } from './jobTemplate';
export type { JobTemplateResponse, JobTemplateCreateRequest, JobTemplateFieldResponse, JobTemplateFieldCreateRequest, JobTemplateWithFieldsResponse } from './jobTemplate';
export { JobTemplateFieldCreateRequestJobFieldTypeEnum } from '../../../workflow-api';

export { jobService } from './job';
export type { JobResponse, JobCreateRequest, JobUpdateRequest, JobFilters } from './job';

export { assetService, AssetResponseLocationTypeEnum, AssetAssignmentCreateRequestExplicitLocationTypeEnum } from './asset';
export type {
  AssetResponse,
  AssetCreateRequest,
  AssetUpdateRequest,
  AssetValueResponse,
  AssetAssignmentResponse,
  AssetAssignmentResponseLocationTypeEnum,
  AssetAssignmentCreateRequest,
  AssetAssignmentUpdateRequest,
  AssetAssignmentReturnRequest,
  AssetAttachmentDto,
  AddressRequest,
  AddressResponse,
  PagedModelAssetResponse,
} from './asset';

export { assetGroupService } from './assetGroup';
export type { AssetGroupResponse, AssetGroupCreateRequest, PagedModelAssetGroupResponse } from './assetGroup';

export { workflowService } from './workflow';
export type {
  WorkflowResponse,
  WorkflowCreateRequest,
  WorkflowStepResponse,
  WorkflowStepCreateRequest,
  WorkflowWithStepsResponse,
  WorkflowBulkUpdateRequest,
} from './workflow';

export { jobWorkflowService } from './jobWorkflow';
export type {
  JobWorkflowResponse,
  JobWorkflowUpdateRequest,
  JobWorkflowStepResponse,
  JobWorkflowStepUpdateRequest,
} from './jobWorkflow';

export { workerJobWorkflowService, WorkerJobWorkflowUploadAttachmentTypeEnum } from './workerJobWorkflow';
export type { WorkerAssignedStepResponse } from './workerJobWorkflow';

export { stepActivityService, UploadAttachmentTypeEnum } from './stepActivity';
export type {
  StepCommentCreateRequest,
  StepCommentResponse,
  StepTimelineItemResponse,
  StepActivityResponse,
  StepAttachmentResponse,
} from './stepActivity';

export { estimateService, EstimateLineItemResponseStatusEnum, LineItemStatusUpdateRequestStatusEnum } from './estimate';
export type {
  EstimateResponse,
  EstimateUpdateRequest,
  EstimateLineItemResponse,
  LineItemStatusUpdateRequest,
  LineItemCreateRequest,
  LineItemUpdateRequest,
  InvoiceResponse,
  EstimateDocumentCreateRequest,
  EstimateDocumentResponse,
  EstimateDocumentLineItemSnapshotResponse,
} from './estimate';

export { dashboardService } from './dashboard';
export type {
  DashboardPreferencesResponse,
  DashboardPreferencesUpdateRequest,
  FinancialSummaryResponse,
  JobLocationResponse,
  JobStatsResponse,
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
  StepVisitLogCreateRequest,
  StepVisitLogResponse,
  StepVisitLogSummaryResponse,
} from './visitLog';

export { companyMemberService } from './companyMember';
export {
  MemberResponseCompanyRoleEnum as CompanyRoleEnum,
  WorkerUpgradeRequestCompanyRoleEnum,
} from '../../../workflow-api';
export type {
  CompanyRole,
  UpgradeWorkerRole,
  MemberResponse,
  MemberInvitationCheckResponse,
  MemberInvitationStatusResponse,
  MemberInviteRequest,
  MemberInviteResponse,
  MemberSignupRequest,
  MemberSignupResponse,
  WorkerUpgradeRequest,
} from './companyMember';

export { UserRole } from '../../types/auth';
export type { User, AuthTokens } from '../../types/auth';

export { certificateService, CertificateType, CERTIFICATE_TYPE_OPTIONS } from './certificate';
export type {
  CertificateResponse,
  CertificateUpdateRequest,
  CertificateUploadPayload,
  PagedCertificates,
  ExpiringCertificateResponse,
} from './certificate';

export { notificationService } from './notification';
export { NotificationResponseTypeEnum, NotificationResponsePriorityEnum } from '../../../workflow-api';
export type {
  NotificationResponse,
  NotificationListParams,
  CursorPagedResponseNotificationResponse,
  NotificationPreferenceResponse,
  NotificationPreferenceUpdateRequest,
  NotificationPreferencesUpdateRequest,
} from './notification';

export { leaveService, LeaveType, LEAVE_TYPE_OPTIONS, LeaveStatus, LEAVE_STATUS_OPTIONS } from './leave';
export type {
  LeaveRequestResponse,
  LeaveRequestCreatePayload,
  LeaveRequestUpdatePayload,
  LeaveCalendarEntry,
  CompanyLeaveRequestFilters,
  PagedLeaveRequests,
} from './leave';

export {
  formService,
  triggerBlobDownload,
  FormFieldDtoTypeEnum,
  FormFieldDtoRoleTargetEnum,
  FORM_FIELD_TYPE_OPTIONS,
  FORM_FIELD_ROLE_TARGET_OPTIONS,
  FORM_FIELD_TYPES_WITH_OPTIONS,
} from './form';
export type {
  FormTemplateRequest,
  FormFieldDto,
  FormFieldValueDto,
  FormFieldValueResponse,
  FormSubmissionCreateRequest,
  FormSubmissionResponse,
  FormAttachmentResponse,
} from './form';
