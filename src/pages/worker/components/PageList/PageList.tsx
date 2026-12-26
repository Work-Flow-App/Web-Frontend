import React, { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import Table from '../../../../components/UI/Table/Table';
import type { ITableAction } from '../../../../components/UI/Table/ITable';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../../components/UI/GlobalModal';
import { SetupForm } from '../SetupForm';
import { InviteWorkerForm } from '../InviteWorkerForm';
import { ResetPasswordForm } from '../ResetPasswordForm';
import { UpgradeWorkerModal } from '../UpgradeWorkerModal';
import { workerService } from '../../../../services/api';
import type { WorkerResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useCompanyRole } from '../../../../contexts/CompanyRoleContext';
import { useSubscription } from '../../../../contexts/SubscriptionContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { columns, type WorkerTableRow } from './DataColumn';

export const PageList: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const hasAutoOpened = useRef(false);
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showSuccess, showError } = useSnackbar();

  const { canManageRoles, refresh: refreshTeam } = useCompanyRole();
  const { refresh: refreshSubscription } = useSubscription();
  // Every save marks the loaded data as old, so the list refreshes by itself
  const { data: rawWorkers, isLoading: loading, isError, refetch } = useQuery(queries.workers());

  const workers = useMemo((): WorkerTableRow[] => {
    const workersData = Array.isArray(rawWorkers) ? rawWorkers : [];
    return workersData.map((worker: WorkerResponse) => ({
      id: worker.id || 0,
      name: worker.name || '',
      email: worker.email || '',
      username: worker.username || '',
      telephone: worker.telephone || '',
      mobile: worker.mobile || '',
      initials: worker.initials || '',
      photoUrl: worker.photoUrl,
      addedOn: worker.createdAt || '',
    }));
  }, [rawWorkers]);

  // Handle add worker
  const handleAddWorker = useCallback(() => {
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.MEDIUM,
      fieldName: 'addWorker',
      children: (
        <SetupForm
          isModal={true}
          onSuccess={() => {
            resetGlobalModalOuterProps();
          }}
        />
      ),
    });
  }, [setGlobalModalOuterProps, resetGlobalModalOuterProps]);

  // Automatically trigger worker creation modal if ?openAddModal=true query parameter is present in URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('openAddModal') === 'true' && !loading && !hasAutoOpened.current) {
      hasAutoOpened.current = true;
      navigate('/company/workers', { replace: true });
      handleAddWorker();
    }
  }, [location.search, loading, navigate, handleAddWorker]);

  // Handle invite worker
  const handleInviteWorker = () => {
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.SMALL,
      fieldName: 'inviteWorker',
      children: (
        <InviteWorkerForm
          onSuccess={() => {
            resetGlobalModalOuterProps();
          }}
          onCancel={() => {
            resetGlobalModalOuterProps();
          }}
        />
      ),
    });
  };

  // Handle edit worker
  const handleEditWorker = useCallback(
    (worker: WorkerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.MEDIUM,
        fieldName: 'editWorker',
        children: (
          <SetupForm
            isModal={true}
            workerId={worker.id}
            onSuccess={() => {
              resetGlobalModalOuterProps();
              }}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  /** Admins only */
  const handleUpgradeWorker = useCallback(
    (worker: WorkerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'upgradeWorkerToMember',
        children: (
          <UpgradeWorkerModal
            workerId={worker.id}
            workerName={worker.name}
            workerUsername={worker.username}
            workerEmail={worker.email}
            onSuccess={() => {
              resetGlobalModalOuterProps();
              void refreshSubscription();
              void refreshTeam();
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps, refreshSubscription, refreshTeam]
  );

  // Handle delete worker
  const handleDeleteWorker = useCallback(
    (worker: WorkerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteWorker',
        children: (
          <ConfirmationModal
            title="Delete this worker for good?"
            message={`${worker.name} can’t be brought back.`}
            description="Their login, certificates, forms, hours, messages and photos are deleted too. Your jobs stay. The username and email can be used again."
            variant="danger"
            confirmButtonText="Delete for good"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await workerService.deleteWorker(worker.id);
                showSuccess(`${worker.name} deleted`);
                resetGlobalModalOuterProps();
                void refreshSubscription();
              } catch (error) {
                console.error('Error deleting worker:', error);
                showError(extractErrorMessage(error, 'Failed to delete worker'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => {
              resetGlobalModalOuterProps();
            }}
          />
        ),
      });
    },
    [showSuccess, showError, refreshSubscription, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const handleResetPassword = useCallback(
    (worker: WorkerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'resetWorkerPassword',
        children: (
          <ResetPasswordForm
            workerId={worker.id}
            workerName={worker.name}
            workerUsername={worker.username}
            onSuccess={() => resetGlobalModalOuterProps()}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const handleViewProfile = useCallback(
    (worker: WorkerTableRow) => {
      navigate(`/company/workers/${worker.id}`);
    },
    [navigate]
  );

  // Define table actions
  const tableActions: ITableAction<WorkerTableRow>[] = useMemo(
    () => [
      {
        id: 'view',
        label: 'View Profile',
        onClick: handleViewProfile,
      },
      {
        id: 'edit',
        label: 'Edit',
        onClick: handleEditWorker,
      },
      ...(canManageRoles ? [{ id: 'upgradeToTeamMember', label: 'Move to office team', onClick: handleUpgradeWorker }] : []),
      {
        id: 'resetPassword',
        label: 'Reset Password',
        onClick: handleResetPassword,
      },
      // The backend lets only an admin delete a worker
      ...(canManageRoles ? [{ id: 'delete', label: 'Delete', onClick: handleDeleteWorker, color: 'error' as const }] : []),
    ],
    [handleViewProfile, handleEditWorker, canManageRoles, handleUpgradeWorker, handleResetPassword, handleDeleteWorker]
  );

  return (
    <PageWrapper
      title="All Workers"
      description="Manage worker details, roles, and assignments in one place."
      actions={[
        {
          label: 'Invite Worker',
          onClick: handleInviteWorker,
          variant: 'outlined',
          color: 'primary',
        },
        {
          label: 'Add Worker',
          onClick: handleAddWorker,
          variant: 'contained',
          color: 'primary',
        },
      ]}
      showSearch
      onSearchChange={setSearch}
      searchPlaceholder="Search workers"
    >
      <Table<WorkerTableRow>
        columns={columns}
        customiseColumns={true}
        data={workers}
        showActions
        actions={tableActions}
        onRowClick={handleViewProfile}
        search={search}
        loading={loading}
        failed={isError && !rawWorkers && { what: 'your workers', onRetry: () => void refetch() }}
        emptyMessage="No workers found. Add your first worker to get started."
        rowsPerPage={10}
        showPagination={true}
        enableStickyLeft={true}
      />
    </PageWrapper>
  );
};
