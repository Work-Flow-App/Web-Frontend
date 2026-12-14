import React, { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getRoleFromToken } from '../../../utils/jwt';
import { extractErrorMessage } from '../../../utils/errorHandler';
import { useVerifyEmail } from '../authQueries';
import { AuthShell } from '../Login/AuthShell';
import { RouteMapDesktop } from '../Login/RouteMapDesktop';
import {
  AuthFooter,
  AuthLinkButton,
  AuthStatus,
  AuthStatusText,
  AuthSubmitButton,
  PhoneStepMap,
} from '../Login/AuthParts';

const homeForRole = (role: string | null) => {
  // New company accounts start on a Free Trial — send them straight to the
  // pricing page so they can see plans and upgrade whenever they're ready.
  if (role === 'ROLE_COMPANY' || role === 'COMPANY') return '/subscribe';
  if (role === 'ROLE_WORKER' || role === 'WORKER') return '/worker';
  return '/company';
};

export const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const tid = searchParams.get('tid');

  const verify = useVerifyEmail();
  const { mutate: verifyEmail } = verify;
  // A link works once: in development React runs effects twice, and the second
  // request would fail and show "This link didn't work" after a good confirmation
  const verifiedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token || verifiedToken.current === token) return;
    verifiedToken.current = token;
    verifyEmail({ token, tid });
  }, [token, tid, verifyEmail]);

  const accessToken = verify.data?.data.accessToken;
  const userRole = accessToken ? getRoleFromToken(accessToken) : null;
  const isCompanyRole = userRole === 'ROLE_COMPANY' || userRole === 'COMPANY';

  useEffect(() => {
    if (!verify.isSuccess) return;
    if (userRole) localStorage.setItem('user_role', userRole);
    const timer = setTimeout(() => navigate(homeForRole(userRole)), 1500);
    return () => clearTimeout(timer);
  }, [verify.isSuccess, userRole, navigate]);

  const status = !token || verify.isError ? 'error' : verify.isSuccess ? 'success' : 'loading';
  const errorMessage = token
    ? extractErrorMessage(verify.error, 'Verification failed. The link may be invalid or expired.')
    : 'No verification token found. Please use the link from your email.';

  const content =
    status === 'loading' ? (
      <AuthStatus icon="clock" title="Confirming your email...">
        <AuthStatusText>Please wait while we verify your email address.</AuthStatusText>
      </AuthStatus>
    ) : status === 'success' ? (
      <AuthStatus icon="check" title="Email confirmed!">
        <AuthStatusText>
          {isCompanyRole
            ? 'Your 14-day free trial has started. Taking you to your plan options...'
            : 'Your email is confirmed. Taking you to your dashboard...'}
        </AuthStatusText>
      </AuthStatus>
    ) : (
      <AuthStatus icon="alert" title="This link didn't work">
        <AuthStatusText>{errorMessage}</AuthStatusText>
        <AuthStatusText>
          Confirmation links work once and expire after 24 hours. If you&apos;ve already confirmed, just
          log in. Otherwise, ask for a new link below.
        </AuthStatusText>
        <AuthSubmitButton onClick={() => navigate('/resend-verification')}>
          Send me a new link
        </AuthSubmitButton>
        <AuthLinkButton onClick={() => navigate('/login')}>Back to Login</AuthLinkButton>
      </AuthStatus>
    );

  return (
    <AuthShell
      desktopMap={<RouteMapDesktop />}
      phoneMap={<PhoneStepMap lit={status === 'success' ? 3 : 2} />}
      footer={<AuthFooter supportSubject="Help with confirming my email" />}
    >
      {content}
    </AuthShell>
  );
};
