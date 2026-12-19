import React, { useState } from 'react';
import { useForm, useWatch, FormProvider } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { Box } from '@mui/material';
import { Snackbar } from '../../../components/UI/Snackbar';
import { UserRole } from '../../../types/auth';
import { useSchema } from '../../../utils/validation';
import { extractErrorMessage } from '../../../utils/errorHandler';
import { getErrorCode, getErrorStatus } from '../../../utils/authFlow';
import { AuthErrorCode } from '../../../enums/AuthErrorCode';
import { useSignup } from '../authQueries';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { AuthShell } from '../Login/AuthShell';
import { RouteMapDesktop } from '../Login/RouteMapDesktop';
import {
  AuthField,
  AuthFooter,
  AuthHeading,
  AuthPasswordField,
  AuthStatus,
  AuthStatusText,
  AuthSubmitButton,
  AuthTabs,
  PhoneStepMap,
} from '../Login/AuthParts';
import { RLForm } from '../Login/styles';
import * as styles from '../Login/styles';
import { ResendConfirmationButton } from './ResendConfirmationButton';
import { SignupFormSchema } from './SignupSchema';
import type { SignupFormData } from './ISignup';
import { trackEvent } from '../../../utils/analytics';

/** What the login page's "I'm new here" tab passes on */
export const Signup: React.FC = () => {
  const navigate = useNavigate();

  const { fieldRules, defaultValues, placeHolders, fieldLabels } = useSchema(SignupFormSchema);

  const methods = useForm<SignupFormData>({
    resolver: yupResolver(fieldRules as unknown as ObjectSchema<SignupFormData>),
    defaultValues,
    mode: 'onChange',
  });

  const { handleSubmit, trigger, getValues, setError, control } = methods;
  const [username, email, password] = useWatch({
    control,
    name: ['username', 'email', 'password'],
  });

  const signup = useSignup();
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [emailConflict, setEmailConflict] = useState<{ code: string; message: string } | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    variant: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    variant: 'success',
  });

  const onSubmit = (data: SignupFormData) => {
    setSnackbar({ open: false, message: '', variant: 'success' });
    setEmailConflict(null);

    signup.mutate(
      {
        username: data.username,
        email: data.email,
        password: data.password,
        role: UserRole.COMPANY,
      },
      {
        onSuccess: () => {
          trackEvent('sign_up', { method: 'password', role: 'company' });
          setSubmittedEmail(data.email);
          setSignupSuccess(true);
        },
        onError: (error) => {
          console.error('Signup failed:', error);
          const errorMessage = extractErrorMessage(error, 'Failed to create account. Please try again.');
          const code = getErrorCode(error);

          if (code === AuthErrorCode.USERNAME_TAKEN) {
            setError('username', { message: errorMessage }, { shouldFocus: true });
          } else if (code === AuthErrorCode.EMAIL_ALREADY_REGISTERED || code === AuthErrorCode.EMAIL_NOT_VERIFIED) {
            setSubmittedEmail(data.email);
            setEmailConflict({ code, message: errorMessage });
          } else {
            setSnackbar({
              open: true,
              message: errorMessage,
              variant: getErrorStatus(error) === 429 ? 'warning' : 'error',
            });
          }
        },
      }
    );
  };

  const filledFields = [username, email, password].filter((value) => !!value?.trim()).length;

  const content = signupSuccess ? (
    <AuthStatus icon="mail" title="Check your inbox">
      <AuthStatusText>
        We&apos;ve sent a confirmation link to <strong>{submittedEmail}</strong>. Click it to activate
        your account.
      </AuthStatusText>
      <Box component="ul" sx={styles.inboxList}>
        <li>Your 14-day free trial starts when you confirm your email.</li>
        <li>The link works for 24 hours.</li>
        <li>Can&apos;t find it? Check your spam or junk folder.</li>
        <li>If you don&apos;t confirm within 7 days, the signup is removed and you can start again.</li>
      </Box>
      <ResendConfirmationButton email={submittedEmail} />
      <Box component="p" sx={styles.footnote}>
        Wrong email?{' '}
        <Box component="button" type="button" sx={styles.textLink} onClick={() => setSignupSuccess(false)}>
          Change it
        </Box>
      </Box>
      <Box component="p" sx={styles.footnote}>
        Already confirmed?{' '}
        <Box component={RouterLink} to="/login" sx={styles.textLink}>
          Log in
        </Box>
      </Box>
    </AuthStatus>
  ) : (
    <>
      <AuthHeading
        title="Start free today"
        subtitle="Free for 14 days. No card needed. Takes about a minute."
      />
      <AuthTabs active="signup" onSelect={(mode) => mode === 'login' && navigate('/login')} />

      <GoogleAuthButton
        analyticsEvent="sign_up"
        onStart={() => setGoogleError(null)}
        onError={(msg) => setGoogleError(msg)}
      />
      {googleError && (
        <Box role="alert" sx={styles.errorAlert}>
          <Box component="span" sx={styles.errorAlertText}>
            {googleError}
          </Box>
        </Box>
      )}
      <Box aria-hidden="true" sx={styles.dividerRow}>
        <Box sx={styles.dividerLine} />
        <Box component="span">or</Box>
        <Box sx={styles.dividerLine} />
      </Box>

      <RLForm onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={styles.formStack}>
          <AuthField<SignupFormData>
            name="username"
            label={fieldLabels.username}
            placeholder={placeHolders.username}
            autoComplete="username"
          />
          <AuthField<SignupFormData>
            name="email"
            type="email"
            label={fieldLabels.email}
            placeholder={placeHolders.email}
            autoComplete="email"
          />
          <AuthPasswordField<SignupFormData>
            name="password"
            label={fieldLabels.password}
            placeholder={placeHolders.password}
            options={{
              // Re-check the match only once the user has typed a confirmation
              onChange: () => {
                if (getValues('confirmPassword')) void trigger('confirmPassword');
              },
            }}
          />
          <AuthPasswordField<SignupFormData>
            name="confirmPassword"
            label={fieldLabels.confirmPassword}
            placeholder={placeHolders.confirmPassword}
          />

          {emailConflict && (
            <Box role="alert" sx={styles.noticeBox}>
              <Box component="span">{emailConflict.message}</Box>
              <Box sx={styles.noticeActions}>
                {emailConflict.code === AuthErrorCode.EMAIL_NOT_VERIFIED ? (
                  <ResendConfirmationButton email={submittedEmail} label="Send it again" appearance="link" />
                ) : (
                  <>
                    <RouterLink to="/login">Log in</RouterLink>
                    <RouterLink to="/forgot-password">Reset my password</RouterLink>
                  </>
                )}
              </Box>
            </Box>
          )}

          <AuthSubmitButton disabled={signup.isPending}>
            {signup.isPending ? 'Creating your account...' : 'Create my account'}
          </AuthSubmitButton>
        </Box>
      </RLForm>
    </>
  );

  return (
    <FormProvider {...methods}>
      <AuthShell
        desktopMap={<RouteMapDesktop />}
        phoneMap={<PhoneStepMap lit={signupSuccess ? 3 : filledFields} />}
        footer={<AuthFooter supportSubject="Help with signing up" />}
        snackbar={
          <Snackbar
            open={snackbar.open}
            message={snackbar.message}
            variant={snackbar.variant}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
          />
        }
      >
        {content}
      </AuthShell>
    </FormProvider>
  );
};
