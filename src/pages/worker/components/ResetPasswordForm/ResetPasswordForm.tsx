import React, { useEffect, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { AxiosError } from 'axios';
import { useMutation } from '@tanstack/react-query';
import { Input } from '../../../../components/UI/Forms/Input';
import { PasswordInput } from '../../../../components/UI/Forms/PasswordInput';
import { workerService } from '../../../../services/api';
import type { WorkerPasswordResetRequest } from '../../../../services/api/worker';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useSchema } from '../../../../utils/validation';
import {
  ResetCredentialsFormSchema,
  type ResetCredentialsFormData,
} from '../../schema/ResetCredentialsFormSchema';
import { FormContainer, FormWrapper } from '../InviteWorkerForm/InviteWorkerForm.styles';
import { UsernameRow, UsernameValue } from './ResetPasswordForm.styles';

interface ResetPasswordFormProps {
  workerId: number;
  workerName: string;
  workerUsername: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

function useResetWorkerCredentials(workerId: number) {
  return useMutation({
    mutationFn: (request: WorkerPasswordResetRequest) => workerService.resetPassword(workerId, request),
  });
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  workerId,
  workerName,
  workerUsername,
  onSuccess,
  onCancel,
}) => {
  const { fieldRules, defaultValues, placeHolders, fieldLabels, isRequireds } =
    useSchema(ResetCredentialsFormSchema);

  const methods = useForm<ResetCredentialsFormData>({
    resolver: yupResolver(fieldRules as unknown as ObjectSchema<ResetCredentialsFormData>),
    defaultValues,
    mode: 'onChange',
  });

  const { handleSubmit, formState: { errors }, setError } = methods;
  const { showSuccess, showError } = useSnackbar();
  const { mutateAsync: resetCredentials, isPending: saving } = useResetWorkerCredentials(workerId);
  const { updateModalTitle, updateGlobalModalInnerConfig, updateOnClose, updateOnConfirm, setSkipResetModal } =
    useGlobalModalInnerContext();

  const onSubmit = useCallback(
    async (data: ResetCredentialsFormData) => {
      try {
        const trimmedUsername = data.newUsername?.trim();
        await resetCredentials({
          newPassword: data.newPassword,
          ...(trimmedUsername ? { newUsername: trimmedUsername } : {}),
        });
        showSuccess(`Credentials updated for ${workerName}.`);
        onSuccess?.();
      } catch (error: unknown) {
        if (error instanceof AxiosError && error.response?.status === 409) {
          setError('newUsername', {
            type: 'manual',
            message: error.response.data?.message || 'Username already taken',
          });
          return;
        }
        showError(extractErrorMessage(error, 'Failed to update credentials.'));
      }
    },
    [resetCredentials, workerName, showSuccess, showError, onSuccess, setError]
  );

  useEffect(() => {
    updateModalTitle(`Reset Credentials — ${workerName}`);
    updateGlobalModalInnerConfig({
      confirmModalButtonText: saving ? 'Saving...' : 'Save Changes',
      cancelButtonText: 'Cancel',
      isConfirmDisabled: saving,
    });
    // Stay open on Save: invalid fields keep their errors in view, and the form closes
    // the modal itself once the save succeeds
    setSkipResetModal?.(true);
    updateOnClose(() => onCancel?.());
    updateOnConfirm(() => handleSubmit(onSubmit)());
  }, [updateModalTitle, updateGlobalModalInnerConfig, setSkipResetModal, updateOnClose, updateOnConfirm, onCancel, onSubmit, handleSubmit, workerName, saving]);

  return (
    <FormProvider {...methods}>
      <FormContainer>
        <UsernameRow>
          Current Username: <UsernameValue>{workerUsername}</UsernameValue>
        </UsernameRow>
        <FormWrapper>
          <PasswordInput
            name="newPassword"
            label={fieldLabels.newPassword}
            placeholder={placeHolders.newPassword}
            fullWidth
            required={isRequireds.newPassword}
            error={errors.newPassword}
          />
          <Input
            name="newUsername"
            label={fieldLabels.newUsername}
            placeholder={placeHolders.newUsername}
            fullWidth
            error={errors.newUsername}
          />
        </FormWrapper>
      </FormContainer>
    </FormProvider>
  );
};
