import { CompanyMembersApi, Configuration, WorkerUpgradeRequestCompanyRoleEnum } from '../../../workflow-api';
import type {
  MemberResponse,
  MemberInvitationStatusResponse,
  MemberInviteRequest,
  MemberSignupRequest,
  MemberSignupResponse,
  MemberResponseCompanyRoleEnum,
} from '../../../workflow-api';
import { env } from '../../config/env';
import { axiosInstance } from './axiosConfig';

export type CompanyRole = MemberResponseCompanyRoleEnum;
/** A worker can't be made an admin; the backend refuses it */
export type UpgradeWorkerRole = Exclude<WorkerUpgradeRequestCompanyRoleEnum, typeof WorkerUpgradeRequestCompanyRoleEnum.CompanyAdmin>;

export type {
  MemberResponse,
  MemberInvitationStatusResponse,
  MemberSignupRequest,
  MemberSignupResponse,
};

function getCompanyMembersApi(): CompanyMembersApi {
  const config = new Configuration({ basePath: env.apiBaseUrl });
  return new CompanyMembersApi(config, env.apiBaseUrl, axiosInstance);
}

export const companyMemberService = {
  async checkInvitation(token: string) {
    return getCompanyMembersApi().companyMemberCheckInvitation(token);
  },

  async getMembers() {
    return getCompanyMembersApi().companyMemberListMembers();
  },

  async inviteMember(data: MemberInviteRequest) {
    return getCompanyMembersApi().companyMemberInviteMember(data);
  },

  async getInvitations() {
    return getCompanyMembersApi().companyMemberListInvitations();
  },

  async updateMemberRole(id: number, companyRole: CompanyRole) {
    return getCompanyMembersApi().companyMemberChangeMemberRole(id, { companyRole });
  },

  async removeMember(id: number) {
    return getCompanyMembersApi().companyMemberRemoveMember(id);
  },

  /** The worker keeps their login and becomes a team member. They have to sign in again. */
  async upgradeWorker(workerId: number, companyRole: UpgradeWorkerRole) {
    return getCompanyMembersApi().companyMemberUpgradeWorkerToMember(workerId, { companyRole });
  },
};
