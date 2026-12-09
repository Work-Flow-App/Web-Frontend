import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/api/auth';
import type { ForgotPasswordRequest, ResetPasswordRequest, SignupRequest } from '../../services/api/auth';
import { workerService } from '../../services/api/worker';
import type { WorkerSignupRequest } from '../../services/api/worker';
import { companyMemberService } from '../../services/api/companyMember';
import type { MemberSignupRequest } from '../../services/api/companyMember';

// ─── Logging in ───────────────────────────────────────────────────────────────

export function useLogin() {
  const { login } = useAuth();
  return useMutation({ mutationFn: login });
}

export function useGoogleLogin() {
  const { loginWithGoogle } = useAuth();
  return useMutation({ mutationFn: loginWithGoogle });
}

// ─── Signing up ───────────────────────────────────────────────────────────────

export function useSignup() {
  return useMutation({
    mutationFn: (request: SignupRequest) => authService.signup(request),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) => authService.resendVerification(email),
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: ({ token, tid }: { token: string; tid: string | null }) => authService.verifyEmail(token, tid),
  });
}

// ─── Password reset ───────────────────────────────────────────────────────────

/** Sends the reset code, both from the forgot-password page and the reset page's "Send a new code" */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (request: ForgotPasswordRequest) => authService.forgotPassword(request),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (request: ResetPasswordRequest) => authService.resetPassword(request),
  });
}

// ─── Invitations ──────────────────────────────────────────────────────────────

// Checked once each time the page opens: a cached answer could show a used invitation as
// still valid, and a refetch after signing up would turn the page into "already used".
const INVITATION_CHECK_OPTIONS = { staleTime: Infinity, gcTime: 0 } as const;

export function useWorkerInvitation(token: string | null) {
  return useQuery({
    queryKey: ['auth', 'worker-invitation', token],
    queryFn: async () => (await workerService.checkInvitation(token as string)).data,
    enabled: !!token,
    ...INVITATION_CHECK_OPTIONS,
  });
}

export function useWorkerSignup() {
  return useMutation({
    mutationFn: (request: WorkerSignupRequest) => authService.signupWorkerViaInvitation(request),
  });
}

export function useCompanyMemberInvitation(token: string | null) {
  return useQuery({
    queryKey: ['auth', 'company-member-invitation', token],
    queryFn: async () => (await companyMemberService.checkInvitation(token as string)).data,
    enabled: !!token,
    ...INVITATION_CHECK_OPTIONS,
  });
}

export function useCompanyMemberSignup() {
  return useMutation({
    mutationFn: (request: MemberSignupRequest) => authService.signupCompanyMember(request),
  });
}
