import React, { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { Box } from '@mui/material';
import { useSchema } from '../../../utils/validation';
import { useResendVerification } from '../authQueries';
import { AuthShell } from '../Login/AuthShell';
import { RouteMapDesktop } from '../Login/RouteMapDesktop';
import {
  AuthField,
  AuthFooter,
  AuthHeading,
  AuthLinkButton,
  AuthStatus,
  AuthStatusText,
  AuthSubmitButton,
  PhoneStepMap,
} from '../Login/AuthParts';
import { RLForm } from '../Login/styles';
import * as styles from '../Login/styles';
import { ResendVerificationFormSchema } from './ResendVerificationSchema';
import type { ResendVerificationFormData } from './IResendVerification';

export const ResendVerification: React.FC = () => {
  const [searchParams] = useSearchParams();
  // The login page links here with the address the user tried to log in with
  const emailFromParams = searchParams.get('email') ?? '';

  const { fieldRules, defaultValues, placeHolders, fieldLabels } =
    useSchema(ResendVerificationFormSchema);

  const methods = useForm<ResendVerificationFormData>({
    resolver: yupResolver(fieldRules as unknown as ObjectSchema<ResendVerificationFormData>),
    defaultValues: emailFromParams ? { ...defaultValues, email: emailFromParams } : defaultValues,
  });

  const { handleSubmit } = methods;

  const navigate = useNavigate();
  const resend = useResendVerification();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const onSubmit = (data: ResendVerificationFormData) => {
    // Errors are ignored: the backend answers 200 whether or not the address exists
    resend.mutate(data.email, { onSettled: () => setSubmittedEmail(data.email) });
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  const content = submittedEmail ? (
    <AuthStatus icon="mail" title="Check your inbox">
      <AuthStatusText>
        If <strong>{submittedEmail}</strong> is signed up and not confirmed yet, we&apos;ve sent it a new
        confirmation link. The link works for 24 hours.
      </AuthStatusText>
      <AuthStatusText>Can&apos;t find it? Check your spam or junk folder.</AuthStatusText>
      <AuthLinkButton onClick={handleBackToLogin}>Back to Login</AuthLinkButton>
    </AuthStatus>
  ) : (
    <>
      <AuthHeading
        title="Get a new confirmation link"
        subtitle="Enter the email you signed up with and we'll send you a new link to confirm it."
      />
      <RLForm onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={styles.formStack}>
          <AuthField<ResendVerificationFormData>
            name="email"
            type="email"
            label={fieldLabels.email}
            placeholder={placeHolders.email}
            autoComplete="email"
          />
          <AuthSubmitButton disabled={resend.isPending}>
            {resend.isPending ? 'Sending...' : 'Send a new link'}
          </AuthSubmitButton>
          <AuthLinkButton onClick={handleBackToLogin}>Back to Login</AuthLinkButton>
        </Box>
      </RLForm>
    </>
  );

  return (
    <FormProvider {...methods}>
      <AuthShell
        desktopMap={<RouteMapDesktop />}
        phoneMap={<PhoneStepMap lit={submittedEmail ? 2 : 1} />}
        footer={<AuthFooter supportSubject="Help with confirming my email" />}
      >
        {content}
      </AuthShell>
    </FormProvider>
  );
};
