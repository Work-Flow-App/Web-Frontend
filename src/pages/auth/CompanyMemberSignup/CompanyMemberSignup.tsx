import React, { useState, useEffect } from 'react';
import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { Box } from '@mui/material';
import { PasswordStrength } from '../../../components/UI/PasswordStrength';
import { Snackbar } from '../../../components/UI/Snackbar';
import type { CompanyRole } from '../../../services/api/companyMember';
import { useSchema } from '../../../utils/validation';
import { extractErrorMessage } from '../../../utils/errorHandler';
import { useCompanyMemberInvitation, useCompanyMemberSignup } from '../authQueries';
import { AuthShell } from '../Login/AuthShell';
import { RouteMapDesktop } from '../Login/RouteMapDesktop';
import {
  AuthField,
  AuthFooter,
  AuthHeading,
  AuthLinkButton,
  AuthPasswordField,
  AuthStatus,
  AuthStatusText,
  AuthSubmitButton,
  PhoneStepMap,
} from '../Login/AuthParts';
import { RLForm } from '../Login/styles';
import * as styles from '../Login/styles';
import { CompanyMemberSignupSchema } from './CompanyMemberSignupSchema';
import type { CompanyMemberSignupFormData } from './CompanyMemberSignupSchema';
import { trackEvent } from '../../../utils/analytics';

const ROLE_LABELS: Record<CompanyRole, string> = {
  COMPANY_ADMIN: 'Admin',
  MANAGER: 'Manager',
  EDITOR: 'Editor',
  VIEWER: 'Viewer',
};

export const CompanyMemberSignup: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const { fieldRules, defaultValues, placeHolders, fieldLabels } = useSchema(CompanyMemberSignupSchema);

  const methods = useForm<CompanyMemberSignupFormData>({
    resolver: yupResolver(fieldRules as unknown as ObjectSchema<CompanyMemberSignupFormData>),
    defaultValues: { ...defaultValues, email: '' },
    mode: 'onChange',
  });

  const { handleSubmit, trigger, getValues, setValue, control } = methods;
  const password = useWatch({ control, name: 'password', defaultValue: '' });

  const navigate = useNavigate();
  const invitation = useCompanyMemberInvitation(token);
  const signup = useCompanyMemberSignup();
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    variant: 'success' | 'error' | 'warning' | 'info';
  }>({ open: false, message: '', variant: 'success' });

  // The invited email can't be changed
  const invitedEmail = invitation.data?.valid ? invitation.data.email : undefined;
  useEffect(() => {
    if (invitedEmail) setValue('email', invitedEmail);
  }, [invitedEmail, setValue]);

  const isCheckingInvitation = !!token && invitation.isPending;
  const companyName = invitation.data?.companyName ?? '';
  const companyRole = (invitation.data?.companyRole as CompanyRole | undefined) ?? null;

  let tokenError: string | null = null;
  if (!token) {
    tokenError = 'Invalid invitation link. Missing token parameter.';
  } else if (invitation.isError) {
    tokenError = extractErrorMessage(
      invitation.error,
      'Failed to validate invitation. Please try again or contact your administrator.'
    );
  } else if (invitation.data && !invitation.data.valid) {
    tokenError =
      invitation.data.status === 'EXPIRED'
        ? 'This invitation has expired. Contact your company administrator for a new one.'
        : invitation.data.status === 'ACCEPTED'
          ? 'This invitation has already been used.'
          : 'This invitation is not valid.';
  }

  const onSubmit = (data: CompanyMemberSignupFormData) => {
    if (!token) {
      setSnackbar({ open: true, message: 'Invalid invitation token', variant: 'error' });
      return;
    }

    setSnackbar({ open: false, message: '', variant: 'success' });

    signup.mutate(
      {
        invitationToken: token,
        email: data.email,
        name: data.name,
        username: data.username,
        password: data.password,
      },
      {
        onSuccess: () => {
          trackEvent('sign_up', { method: 'password', role: 'company_member' });
          setSnackbar({
            open: true,
            message: `Account created successfully! Welcome to ${companyName || 'your company'}. Redirecting to login...`,
            variant: 'success',
          });

          setTimeout(() => navigate('/login'), 3000);
        },
        onError: (error) => {
          setSnackbar({
            open: true,
            message: extractErrorMessage(error, 'Failed to create account. Please try again.'),
            variant: 'error',
          });
        },
      }
    );
  };

  const roleLabel = companyRole ? ROLE_LABELS[companyRole] : null;

  let content: React.ReactNode;
  if (isCheckingInvitation) {
    content = (
      <AuthStatus icon="clock" title="Checking your invitation...">
        <AuthStatusText>Please wait while we verify your invitation link.</AuthStatusText>
      </AuthStatus>
    );
  } else if (tokenError || !token) {
    content = (
      <AuthStatus icon="alert" title="This invitation link didn't work">
        <AuthStatusText>
          {tokenError || 'This invitation link is invalid or has expired. Contact your administrator.'}
        </AuthStatusText>
        <AuthSubmitButton onClick={() => navigate('/login')}>Go to Login</AuthSubmitButton>
      </AuthStatus>
    );
  } else {
    content = (
      <>
        <AuthHeading
          title={companyName ? `Join ${companyName}` : 'Join your team'}
          subtitle={
            roleLabel
              ? `You're invited as ${roleLabel}. Complete your profile to get started.`
              : 'Complete your profile to join your company workspace.'
          }
        />
        {roleLabel && <Box sx={styles.roleChip}>{roleLabel}</Box>}
        <RLForm onSubmit={handleSubmit(onSubmit)} noValidate>
          <Box sx={styles.formStack}>
            <AuthField<CompanyMemberSignupFormData>
              name="email"
              type="email"
              label={fieldLabels.email}
              placeholder={placeHolders.email}
              autoComplete="email"
              readOnly
            />
            <AuthField<CompanyMemberSignupFormData>
              name="name"
              label={fieldLabels.name}
              placeholder={placeHolders.name}
              autoComplete="name"
            />
            <AuthField<CompanyMemberSignupFormData>
              name="username"
              label={fieldLabels.username}
              placeholder={placeHolders.username}
              autoComplete="username"
            />
            <AuthPasswordField<CompanyMemberSignupFormData>
              name="password"
              label={fieldLabels.password}
              placeholder={placeHolders.password}
              hint={<PasswordStrength password={password} />}
              options={{
                // Re-check the match only once the user has typed a confirmation
                onChange: () => {
                  if (getValues('confirmPassword')) void trigger('confirmPassword');
                },
              }}
            />
            <AuthPasswordField<CompanyMemberSignupFormData>
              name="confirmPassword"
              label={fieldLabels.confirmPassword}
              placeholder={placeHolders.confirmPassword}
            />
            <AuthSubmitButton disabled={signup.isPending}>
              {signup.isPending ? 'Creating your account...' : 'Create my account'}
            </AuthSubmitButton>
            <AuthLinkButton onClick={() => navigate('/login')}>
              Already have an account? Log in
            </AuthLinkButton>
          </Box>
        </RLForm>
      </>
    );
  }

  return (
    <FormProvider {...methods}>
      <AuthShell
        desktopMap={<RouteMapDesktop />}
        phoneMap={<PhoneStepMap lit={isCheckingInvitation || tokenError || !token ? 0 : 1} />}
        footer={<AuthFooter supportSubject="Help with my invitation" />}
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
