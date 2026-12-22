import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Typography } from '@mui/material';
import { StandaloneDropdown } from '../../../../components/UI/Forms/Dropdown';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal';
import {
  companyMemberService,
  WorkerUpgradeRequestCompanyRoleEnum,
  type MemberResponse,
  type UpgradeWorkerRole,
} from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { getErrorStatus } from '../../../../utils/authFlow';
import * as S from './UpgradeWorkerModal.styles';

export interface UpgradeWorkerModalProps {
  workerId: number;
  workerName: string;
  workerUsername?: string;
  workerEmail?: string;
  onSuccess?: (member: MemberResponse) => void;
  onCancel?: () => void;
}

const UPGRADE_ROLE_OPTIONS: { label: string; value: UpgradeWorkerRole }[] = [
  { label: 'Manager', value: WorkerUpgradeRequestCompanyRoleEnum.Manager },
  { label: 'Editor', value: WorkerUpgradeRequestCompanyRoleEnum.Editor },
  { label: 'Viewer', value: WorkerUpgradeRequestCompanyRoleEnum.Viewer },
];

function getUpgradeErrorMessage(error: unknown): string {
  const status = getErrorStatus(error);
  const extracted = extractErrorMessage(error, '');

  if (status === 409) {
    return extracted || 'This worker is already a company member.';
  }
  if (status === 400) {
    return extracted || 'Cannot assign COMPANY_ADMIN role.';
  }
  if (status === 404) {
    return extracted || 'Worker not found. They may have already been upgraded.';
  }
  if (status === 403) {
    return extracted || 'Only a Company Admin can upgrade workers to team members.';
  }
  return extracted || 'Failed to upgrade worker. Please try again.';
}

export const UpgradeWorkerModal: React.FC<UpgradeWorkerModalProps> = ({
  workerId,
  workerName,
  workerUsername,
  workerEmail,
  onSuccess,
  onCancel,
}) => {
  const [selectedRole, setSelectedRole] = useState<UpgradeWorkerRole>(
    WorkerUpgradeRequestCompanyRoleEnum.Editor
  );
  const selectedRoleRef = useRef<UpgradeWorkerRole>(WorkerUpgradeRequestCompanyRoleEnum.Editor);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { showSuccess, showError } = useSnackbar();
  const {
    updateModalTitle,
    updateGlobalModalInnerConfig,
    updateOnClose,
    updateOnConfirm,
    setSkipResetModal,
  } = useGlobalModalInnerContext();

  const handleConfirm = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await companyMemberService.upgradeWorker(workerId, selectedRoleRef.current);
      showSuccess(`${workerName || 'Worker'} upgraded to team member.`);
      onSuccess?.(response.data);
    } catch (error) {
      const message = getUpgradeErrorMessage(error);
      setErrorMessage(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
  }, [submitting, workerId, workerName, showSuccess, showError, onSuccess]);

  useEffect(() => {
    updateModalTitle('Upgrade to Team Member');
    updateGlobalModalInnerConfig({
      confirmModalButtonText: submitting ? 'Upgrading...' : 'Upgrade to Team Member',
      cancelButtonText: 'Cancel',
      isConfirmDisabled: submitting,
    });
    setSkipResetModal?.(true);
    updateOnClose(() => {
      if (!submitting) onCancel?.();
    });
    updateOnConfirm(() => {
      void handleConfirm();
    });
  }, [
    updateModalTitle,
    updateGlobalModalInnerConfig,
    setSkipResetModal,
    updateOnClose,
    updateOnConfirm,
    onCancel,
    handleConfirm,
    submitting,
  ]);

  const identityHint = [workerUsername ? `@${workerUsername}` : null, workerEmail]
    .filter(Boolean)
    .join(' · ');

  return (
    <S.FormContainer>
      <Typography variant="body2" color="text.secondary">
        Promote <strong>{workerName}</strong>
        {identityHint ? ` (${identityHint})` : ''} to a company team member.
      </Typography>

      <S.InfoList>
        <li>They keep their existing login and password (no new invitation needed).</li>
        <li>They move from Workers to Team, and their job history is kept.</li>
        <li>Their current session will be signed out and they must log in again.</li>
      </S.InfoList>

      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

      <StandaloneDropdown
        name="companyRole"
        label="Team Role"
        placeHolder="Select role"
        preFetchedOptions={UPGRADE_ROLE_OPTIONS}
        defaultValue={selectedRole}
        disablePortal
        onChange={(value) => {
          const nextRole = value as UpgradeWorkerRole;
          setSelectedRole(nextRole);
          selectedRoleRef.current = nextRole;
        }}
      />
    </S.FormContainer>
  );
};
