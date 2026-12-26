import { shortDate } from '../../../../../utils/shortDate';
import React, { useState, useEffect, useRef } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import type { ObjectSchema } from 'yup';
import { Input } from '../../../../../components/UI/Forms/Input';
import { StandaloneDropdown } from '../../../../../components/UI/Forms/Dropdown';
import { companyMemberService } from '../../../../../services/api/companyMember';
import type { CompanyRole } from '../../../../../services/api/companyMember';
import { MemberInviteRequestCompanyRoleEnum } from '../../../../../../workflow-api';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { useGlobalModalInnerContext } from '../../../../../components/UI/GlobalModal';
import { extractErrorMessage } from '../../../../../utils/errorHandler';
import { getErrorStatus } from '../../../../../utils/authFlow';
import { useSchema } from '../../../../../utils/validation';
import { InviteMemberFormSchema } from './InviteMemberFormSchema';
import { FormContainer, FormWrapper } from './InviteMemberForm.styles';

interface InviteMemberFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface InviteFormData {
  email: string;
}

const ROLE_OPTIONS = [
  { label: 'Manager', value: MemberInviteRequestCompanyRoleEnum.Manager },
  { label: 'Editor', value: MemberInviteRequestCompanyRoleEnum.Editor },
  { label: 'Viewer', value: MemberInviteRequestCompanyRoleEnum.Viewer },
];

export const InviteMemberForm: React.FC<InviteMemberFormProps> = ({ onSuccess, onCancel }) => {
  const { fieldRules, defaultValues, placeHolders, fieldLabels } = useSchema(InviteMemberFormSchema);

  const methods = useForm<InviteFormData>({
    resolver: yupResolver(fieldRules as unknown as ObjectSchema<InviteFormData>),
    defaultValues,
    mode: 'onChange',
  });

  const { handleSubmit, formState: { errors, isSubmitting } } = methods;
  const { showSuccess, showError } = useSnackbar();
  const { updateModalTitle, updateGlobalModalInnerConfig, updateOnClose, updateOnConfirm, setSkipResetModal } =
    useGlobalModalInnerContext();

  const [companyRole, setCompanyRole] = useState<CompanyRole>(MemberInviteRequestCompanyRoleEnum.Editor);
  const companyRoleRef = useRef<CompanyRole>(MemberInviteRequestCompanyRoleEnum.Editor);

  useEffect(() => {
    updateModalTitle('Invite Team Member');
    updateGlobalModalInnerConfig({
      confirmModalButtonText: isSubmitting ? 'Sending...' : 'Send Invitation',
      cancelButtonText: 'Cancel',
      isConfirmDisabled: isSubmitting,
    });
    // Stay open on Save: invalid fields keep their errors in view, and the form closes
    // the modal itself once the save succeeds
    setSkipResetModal?.(true);
    updateOnClose(() => onCancel?.());
    updateOnConfirm(() => {
      handleSubmit(onSubmit)();
    });
  }, [updateModalTitle, updateGlobalModalInnerConfig, setSkipResetModal, updateOnClose, updateOnConfirm, onCancel, isSubmitting]);

  const onSubmit = async (data: InviteFormData) => {
    try {
      const response = await companyMemberService.inviteMember({
        email: data.email,
        companyRole: companyRoleRef.current,
      });
      showSuccess(
        response.data.expiresAt
          ? `Invitation sent to ${response.data.email}. Expires: ${shortDate(response.data.expiresAt)}`
          : `Invitation sent to ${response.data.email}.`
      );
      onSuccess?.();
    } catch (error) {
      const message = extractErrorMessage(error, 'Failed to send invitation. Please try again.');
      if (getErrorStatus(error) === 409) {
        methods.setError('email', { type: 'manual', message });
      }
      showError(message);
    }
  };

  return (
    <FormProvider {...methods}>
      <FormContainer>
        <FormWrapper>
          <Input
            name="email"
            label={fieldLabels.email}
            type="email"
            placeholder={placeHolders.email}
            fullWidth
            error={errors.email}
          />
          <StandaloneDropdown
            name="companyRole"
            label="Role"
            placeHolder="Select role"
            preFetchedOptions={ROLE_OPTIONS}
            defaultValue={companyRole}
            disablePortal
            onChange={(value) => {
              setCompanyRole(value as CompanyRole);
              companyRoleRef.current = value as CompanyRole;
            }}
          />
        </FormWrapper>
      </FormContainer>
    </FormProvider>
  );
};
