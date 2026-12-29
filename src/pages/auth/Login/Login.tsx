import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { Box, Link } from '@mui/material';
import { getRoleFromToken } from '../../../utils/jwt';
import { extractErrorMessage } from '../../../utils/errorHandler';
import { forgetLoggedOutEverywhere, safeRedirectPath, wasLoggedOutEverywhere } from '../../../utils/authFlow';
import { useSchema } from '../../../utils/validation';
import { useLogin } from '../authQueries';
import { LoginFormSchema } from './LoginSchema';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { SUPPORT_EMAIL } from './constants';
import { useGreeting } from './useGreeting';
import { useFormRouteProgress } from './useFormRouteProgress';
import { redirectByRole } from './redirectByRole';
import { RouteMapDesktop } from './RouteMapDesktop';
import { RouteMapPhone } from './RouteMapPhone';
import { AuthShell } from './AuthShell';
import { RLInput, RLForm } from './styles';
import * as styles from './styles';
import type { LoginFormData } from './ILogin';
import type { AuthResponse } from '../../../services/api';
import type { ApiResponse } from '../../../services/api/client';
import { trackEvent } from '../../../utils/analytics';

// ─── Main component ───────────────────────────────────────────────────────────

export const Login: React.FC = () => {
  const loginSchema = useSchema(LoginFormSchema);
  const schema = loginSchema;

  const methods = useForm<LoginFormData>({
    resolver: yupResolver(schema.fieldRules as unknown as ObjectSchema<LoginFormData>),
    defaultValues: loginSchema.defaultValues,
  });

  const {
    handleSubmit,
    watch,
    register,
    formState: { errors },
  } = methods;

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirect'));
  const greeting = useGreeting();
  const login = useLogin();
  const isLoading = login.isPending;

  // ── UI state ────────────────────────────────────────────────────────────────
  const [showResendLink, setShowResendLink] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);
  // Shown once: after a refresh the page greets them as usual
  const [loggedOutEverywhere] = useState(wasLoggedOutEverywhere);
  useEffect(forgetLoggedOutEverywhere, []);

  // ── Watch form values for route progress ────────────────────────────────────
  const watchedUserName = watch('userName') ?? '';
  const watchedPassword = watch('password') ?? '';

  // ── Dynamic Heading and Subheading ──────────────────────────────────────────
  const heading = greeting || 'Good afternoon';
  const subheading = 'Log in to see today\u2019s jobs. Your day fills in as you type.';

  // ── Route progress for phone ────────────────────────────────────────────────
  const routeProgress = useFormRouteProgress({
    name: '',
    userName: watchedUserName,
    password: watchedPassword,
    mode: 'login',
  });

  // ── Handlers ────────────────────────────────────────────────────────────────

  const goToSignup = () => {
    const rawRedirect = searchParams.get('redirect');
    navigate(rawRedirect ? `/signup?redirect=${encodeURIComponent(rawRedirect)}` : '/signup');
  };

  const goToHome = (response: ApiResponse<AuthResponse>) => {
    trackEvent('login', { method: 'password' });
    const role = response.data.accessToken ? getRoleFromToken(response.data.accessToken) : null;
    if (role) localStorage.setItem('user_role', role);

    redirectByRole(role, navigate, redirectTo);
  };

  const onSubmit = (data: LoginFormData) => {
    setErrorMsg(null);
    setShowResendLink(false);

    login.mutate(
      { userName: data.userName, password: data.password },
      {
        onSuccess: goToHome,
        onError: (error) => {
          const msg = extractErrorMessage(error, 'Failed to sign in. Please try again.');
          if (msg === 'User is disabled') {
            setShowResendLink(true);
            setErrorMsg(
              "Your email isn't confirmed yet. Click the link in the email we sent you, or send a new one."
            );
          } else {
            setErrorMsg(msg);
          }
        },
      }
    );
  };

  // ── Shared UI sub-elements ──────────────────────────────────────────────────

  const LoggedOutHeading = (
    <Box role="status" sx={styles.noticeRow}>
      <Box component="svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" sx={styles.noticeTick}>
        <path d="M5.5 12.5l4 4 9-9.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </Box>
      <Box sx={styles.headingBox}>
        <Box component="h1" sx={styles.noticeTitle}>
          You are logged out everywhere
        </Box>
        <Box component="p" sx={styles.subStyle}>
          Does someone else know your password?{' '}
          <Link component={RouterLink} to="/forgot-password" sx={styles.noticeLink}>
            Change my password
          </Link>
        </Box>
      </Box>
    </Box>
  );

  const FormHeading = (
    <Box sx={styles.headingBox}>
      <Box component="h1" sx={styles.h1Style}>
        {heading}
      </Box>
      <Box component="p" sx={styles.subStyle}>
        {subheading}
      </Box>
    </Box>
  );

  const TabGroup = (
    <Box role="tablist" aria-label="Log in or start free" sx={styles.tabGroup}>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected
        sx={styles.tabBtnActive}
      >
        I have an account
      </Box>
      <Box
        component="button"
        type="button"
        role="tab"
        aria-selected={false}
        sx={styles.tabBtnInactive}
        onClick={goToSignup}
      >
        I&apos;m new here
      </Box>
    </Box>
  );

  const GoogleWrapper = (
    <GoogleAuthButton
      redirectTo={redirectTo}
      onStart={() => setErrorMsg(null)}
      onError={(msg) => setErrorMsg(msg)}
    />
  );

  const DividerEl = (
    <Box aria-hidden="true" sx={styles.dividerRow}>
      <Box sx={styles.dividerLine} />
      <Box component="span">or</Box>
      <Box sx={styles.dividerLine} />
    </Box>
  );

  // One message at a time, for the first field that needs attention
  const errorText = errorMsg ?? errors.userName?.message ?? errors.password?.message ?? null;
  const hasError = !!errorText;

  const FormBody = (
    <RLForm
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <Box sx={styles.formStack}>

        {/* Username/Email field */}
        <Box sx={styles.fieldWrapper}>
          <Box component="label" htmlFor="rl-user" sx={styles.fieldLabel}>
            {schema.fieldLabels.userName}
          </Box>
          <RLInput
            id="rl-user"
            type="text"
            autoComplete="username"
            placeholder={schema.placeHolders.userName}
            aria-invalid={!!errors.userName}
            {...register('userName')}
          />
        </Box>

        {/* Password field */}
        <Box sx={styles.fieldWrapper}>
          <Box component="label" htmlFor="rl-pass" sx={styles.fieldLabel}>
            {schema.fieldLabels.password}
          </Box>
          <Box sx={styles.passWrapper}>
            <RLInput
              id="rl-pass"
              type={showPass ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={schema.placeHolders.password}
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <Box
              component="button"
              type="button"
              aria-pressed={showPass}
              sx={styles.eyeBtn}
              onClick={() => setShowPass((s) => !s)}
            >
              {showPass ? 'Hide' : 'Show'}
            </Box>
          </Box>
        </Box>

        {/* Error Alert */}
        {hasError && errorText && (
          <Box role="alert" sx={styles.errorAlert}>
            <Box
              component="svg"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              sx={styles.errorAlertIcon}
            >
              <circle cx="10" cy="10" r="8" stroke="#8A1C12" strokeWidth="1.8" />
              <line x1="10" y1="6" x2="10" y2="11" stroke="#8A1C12" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="10" cy="14" r="1" fill="#8A1C12" />
            </Box>
            <Box component="span" sx={styles.errorAlertText}>
              {errorText}
              {showResendLink && (
                <>
                  {' '}
                  <Link
                    href={`/resend-verification?email=${encodeURIComponent(watchedUserName)}`}
                    sx={styles.resendLink}
                  >
                    Send the confirmation email again
                  </Link>
                </>
              )}
            </Box>
          </Box>
        )}

        {/* Submit button with arrow */}
        <Box
          component="button"
          type="submit"
          disabled={isLoading}
          sx={styles.submitBtn}
        >
          <Box component="span">
            {isLoading ? 'Checking...' : 'Log in'}
          </Box>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Box>

        {/* Reset link */}
        <Box
          component="button"
          type="button"
          sx={styles.resetLink}
          onClick={() => navigate('/forgot-password')}
        >
          Can&apos;t get in? Reset your password
        </Box>
      </Box>
    </RLForm>
  );

  const SupportCard = (
    <Box sx={styles.supportCard}>
      <Box sx={styles.supportIconBox}>
        <Box
          component="svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0B0E0B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          sx={styles.supportSvg}
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </Box>
      </Box>
      <Box sx={styles.supportTextStack}>
        <Box component="span" sx={styles.supportTitle}>
          Stuck? Just mail us.
        </Box>
        <Box
          component="a"
          href={`mailto:${SUPPORT_EMAIL}?subject=Help%20with%20logging%20in`}
          sx={styles.supportEmailText}
        >
          {SUPPORT_EMAIL}
        </Box>
      </Box>
    </Box>
  );

  const PrivacyNote = (
    <Box component="p" sx={styles.privacyRow}>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      <Box component="span">Your jobs and customer details are kept private</Box>
    </Box>
  );

  const DesktopMap = <RouteMapDesktop />;

  const PhoneMap = (
    <RouteMapPhone
      seg1={routeProgress.seg1}
      seg2={routeProgress.seg2}
      seg3={routeProgress.seg3}
      pin1Fill={routeProgress.pin1Fill}
      pin1Stroke={routeProgress.pin1Stroke}
      pin2Fill={routeProgress.pin2Fill}
      pin2Stroke={routeProgress.pin2Stroke}
      pin3Fill={routeProgress.pin3Fill}
      pin3Stroke={routeProgress.pin3Stroke}
      lit={routeProgress.lit}
    />
  );

  return (
    <AuthShell
      desktopMap={DesktopMap}
      phoneMap={PhoneMap}
      footer={
        <>
          {SupportCard}
          {PrivacyNote}
        </>
      }
    >
      {loggedOutEverywhere ? LoggedOutHeading : FormHeading}
      {TabGroup}
      {GoogleWrapper}
      {DividerEl}
      {FormBody}
    </AuthShell>
  );
};
export default Login;
