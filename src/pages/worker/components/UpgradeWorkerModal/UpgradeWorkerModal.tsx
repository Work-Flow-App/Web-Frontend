import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Typography } from '@mui/material';
import { WorkerUpgradeRequestCompanyRoleEnum as Role } from '../../../../../workflow-api';
import { StandaloneDropdown } from '../../../../components/UI/Forms/Dropdown';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal';
import { companyMemberService, type UpgradeWorkerRole } from '../../../../services/api/companyMember';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import * as S from './UpgradeWorkerModal.styles';

interface UpgradeWorkerModalProps {
  workerId: number;
  workerName: string;
  workerUsername?: string;
  workerEmail?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ROLES: { label: string; value: UpgradeWorkerRole; can: string }[] = [
  { label: 'Manager', value: Role.Manager, can: 'A manager can do almost everything. Only an admin can change roles, your plan, or delete a worker.' },
  { label: 'Editor', value: Role.Editor, can: 'An editor can add and change jobs, customers and equipment, but not delete them or change workers and prices.' },
  { label: 'Viewer', value: Role.Viewer, can: 'A viewer can look at everything and change nothing.' },
];

/** Makes a worker part of the office team, with the login they already have. */
export const UpgradeWorkerModal: React.FC<UpgradeWorkerModalProps> = ({ workerId, workerName, workerUsername, workerEmail, onSuccess, onCancel }) => {
  const [role, setRole] = useState<UpgradeWorkerRole>(Role.Editor);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  // A second press can come before the button is drawn as busy
  const busy = useRef(false);
  const { showSuccess } = useSnackbar();
  const { updateModalTitle, updateGlobalModalInnerConfig, updateOnClose, updateOnConfirm, setSkipResetModal } = useGlobalModalInnerContext();

  const save = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setProblem('');
    try {
      await companyMemberService.upgradeWorker(workerId, role);
      showSuccess(`${workerName || 'The worker'} is now in your office team.`);
      onSuccess?.();
    } catch (error) {
      setProblem(extractErrorMessage(error, 'That didn’t work. Please try again.'));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, [workerId, workerName, role, showSuccess, onSuccess]);

  useEffect(() => {
    updateModalTitle('Move to office team');
    updateGlobalModalInnerConfig({ confirmModalButtonText: saving ? 'Moving...' : 'Move them', cancelButtonText: 'Cancel', isConfirmDisabled: saving });
    // Stays open when it fails, so the reason can be read
    setSkipResetModal?.(true);
    updateOnClose(() => {
      if (!busy.current) onCancel?.();
    });
    updateOnConfirm(() => void save());
  }, [updateModalTitle, updateGlobalModalInnerConfig, setSkipResetModal, updateOnClose, updateOnConfirm, onCancel, save, saving]);

  const who = [workerUsername && `@${workerUsername}`, workerEmail].filter(Boolean).join(', ');
  return (
    <S.FormContainer>
      <S.Who>
        <strong>{workerName}</strong>
        {who && ` (${who})`} will work in the office app.
      </S.Who>
      <StandaloneDropdown
        name="companyRole"
        label="What can they do?"
        placeHolder="Select role"
        preFetchedOptions={ROLES.map(({ label, value }) => ({ label, value }))}
        defaultValue={role}
        disablePortal
        onChange={(value) => setRole(value as UpgradeWorkerRole)}
      />
      <Typography variant="body2">{ROLES.find((one) => one.value === role)?.can}</Typography>
      <S.Notes>
        <li>They keep the same login and password.</li>
        <li>They leave your list of workers, so give their open steps to someone else.</li>
        <li>What they did on jobs is kept.</li>
        <li>They are signed out now and have to sign in again.</li>
      </S.Notes>
      {problem && <Alert severity="error">{problem}</Alert>}
    </S.FormContainer>
  );
};
