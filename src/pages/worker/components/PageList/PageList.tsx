import React, { useCallback, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
  const navigate = useNavigate();
  const location = useLocation();
  const hasAutoOpened = useRef(false);
  const queryClient = useQueryClient();
  const { canManageRoles } = useCompanyRole();
  const { refresh: refreshSubscription } = useSubscription();
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showSuccess, showError } = useSnackbar();

  const workersQuery = useQuery(queries.workers());
  const rawWorkers = workersQuery.data;
  const loading = workersQuery.isLoading;

  useEffect(() => {
    if (workersQuery.error) {
      showError(extractErrorMessage(workersQuery.error, 'Failed to load workers'));
    }
  }, [workersQuery.error, showError]);

  const invalidateWorkerRelatedQueries = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['workers'] }),
      queryClient.invalidateQueries({ queryKey: ['company', 'members'] }),
      queryClient.invalidateQueries({ queryKey: ['company', 'usage'] }),
      queryClient.invalidateQueries({ queryKey: ['company', 'dashboard'] }),
      refreshSubscription(),
    ]);
  }, [queryClient, refreshSubscription]);

  const fetchWorkers = useCallback(() => {
    void invalidateWorkerRelatedQueries();
  }, [invalidateWorkerRelatedQueries]);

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
      addedOn: worker.createdAt ? new Date(worker.createdAt).toLocaleDateString() : '',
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
            fetchWorkers();
          }}
        />
      ),
    });
  }, [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchWorkers]);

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
              fetchWorkers();
            }}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchWorkers]
  );

  // Handle upgrade worker to team member (COMPANY_ADMIN only)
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
              void invalidateWorkerRelatedQueries();
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps, invalidateWorkerRelatedQueries]
  );

  // Handle delete worker
  const handleDeleteWorker = useCallback(
    (worker: WorkerTableRow) => {
      const identityParts = [
        worker.username ? `username "@${worker.username}"` : null,
        worker.email ? `email "${worker.email}"` : null,
      ].filter(Boolean);
      const freedText =
        identityParts.length > 0
          ? ` Their ${identityParts.join(' and ')} will be permanently removed and immediately reusable.`
          : '';

      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteWorker',
        children: (
          <ConfirmationModal
            title="Permanently Delete Worker"
            message={`Permanently delete ${worker.name}? This cannot be undone.`}
            description={`Their account, files, job history, timesheets, and comments will be permanently deleted.${freedText}`}
            variant="danger"
            confirmButtonText="Delete Permanently"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await workerService.deleteWorker(worker.id);
                showSuccess(`${worker.name} permanently deleted`);
                resetGlobalModalOuterProps();
                await invalidateWorkerRelatedQueries();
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
    [showSuccess, showError, invalidateWorkerRelatedQueries, setGlobalModalOuterProps, resetGlobalModalOuterProps]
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
      ...(canManageRoles
        ? [
            {
              id: 'upgradeToTeamMember',
              label: 'Upgrade to Team Member',
              onClick: handleUpgradeWorker,
            },
          ]
        : []),
      {
        id: 'resetPassword',
        label: 'Reset Password',
        onClick: handleResetPassword,
      },
      {
        id: 'delete',
        label: 'Delete',
        onClick: handleDeleteWorker,
        color: 'error' as const,
      },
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
      searchPlaceholder="Search workers"
    >
      <Table<WorkerTableRow>
        columns={columns}
        customiseColumns={true}
        data={workers}
        selectable
        showActions
        actions={tableActions}
        onRowClick={handleViewProfile}
        loading={loading}
        emptyMessage="No workers found. Add your first worker to get started."
        rowsPerPage={10}
        showPagination={true}
        enableStickyLeft={true}
      />
    </PageWrapper>
  );
};
