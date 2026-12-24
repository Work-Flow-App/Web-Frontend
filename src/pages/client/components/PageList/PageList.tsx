import React, { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import Table from '../../../../components/UI/Table/Table';
import type { ITableAction } from '../../../../components/UI/Table/ITable';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../../components/UI/GlobalModal';
import { SetupForm } from '../SetupForm';
import { companyClientService } from '../../../../services/api';
import type { ClientResponse } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useFetch } from '../../../../hooks';
import { columns, type ClientTableRow } from './DataColumn';

export const PageList: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const hasAutoOpened = useRef(false);
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showSuccess, showError } = useSnackbar();

  const { data: rawClients, loading, error, refetch: fetchClients } = useFetch(
    () => companyClientService.getAllClients(),
    [],
    { onError: (err) => showError(extractErrorMessage(err, 'Failed to load clients')) }
  );

  const clients = useMemo((): ClientTableRow[] => {
    const clientsData = Array.isArray(rawClients) ? rawClients : [];
    return clientsData.map((client: ClientResponse) => ({
      id: client.id || 0,
      name: client.name || '',
      email: client.email || '',
      telephone: client.telephone || '',
      mobile: client.mobile || '',
      address: client.address || '',
      addedOn: client.createdAt ? new Date(client.createdAt).toLocaleDateString() : '',
    }));
  }, [rawClients]);

  // Handle add client
  const handleAddClient = useCallback(() => {
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.MEDIUM,
      fieldName: 'addClient',
      children: (
        <SetupForm
          isModal={true}
          onSuccess={() => {
            resetGlobalModalOuterProps();
            fetchClients();
          }}
        />
      ),
    });
  }, [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchClients]);

  // Automatically trigger client creation modal if ?openAddModal=true query parameter is present in URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('openAddModal') === 'true' && !loading && !hasAutoOpened.current) {
      hasAutoOpened.current = true;
      navigate('/company/clients', { replace: true });
      handleAddClient();
    }
  }, [location.search, loading, navigate, handleAddClient]);

  // Handle edit client
  const handleEditClient = useCallback(
    (client: ClientTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.MEDIUM,
        fieldName: 'editClient',
        children: (
          <SetupForm
            isModal={true}
            clientId={client.id}
            onSuccess={() => {
              resetGlobalModalOuterProps();
              fetchClients();
            }}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchClients]
  );

  // Handle delete client
  const handleDeleteClient = useCallback(
    (client: ClientTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteClient',
        children: (
          <ConfirmationModal
            title="Delete Client"
            message={`Are you sure you want to delete ${client.name}?`}
            description="This action cannot be undone."
            variant="danger"
            confirmButtonText="Delete"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await companyClientService.deleteClient(client.id);
                showSuccess(`${client.name} deleted successfully`);
                resetGlobalModalOuterProps();
                fetchClients();
              } catch (error) {
                console.error('Error deleting client:', error);
                showError(extractErrorMessage(error, 'Failed to delete client'));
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
    [showSuccess, showError, fetchClients, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  // Define table actions
  const tableActions: ITableAction<ClientTableRow>[] = useMemo(
    () => [
      {
        id: 'edit',
        label: 'Edit',
        onClick: handleEditClient,
      },
      {
        id: 'delete',
        label: 'Delete',
        onClick: handleDeleteClient,
        color: 'error' as const,
      },
    ],
    [handleEditClient, handleDeleteClient]
  );

  return (
    <PageWrapper
      title="All Clients"
      description="Manage client details and information in one place."
      actions={[
        {
          label: 'Add Client',
          onClick: handleAddClient,
          variant: 'contained',
          color: 'primary',
        },
      ]}
      showSearch
      onSearchChange={setSearch}
      searchPlaceholder="Search clients"
    >
      <Table<ClientTableRow>
        columns={columns}
        data={clients}
        selectable
        showActions
        actions={tableActions}
        search={search}
        loading={loading}
        failed={!!error && { what: 'your clients', onRetry: fetchClients }}
        emptyMessage="No clients found. Add your first client to get started."
        rowsPerPage={10}
        showPagination={true}
        enableStickyLeft={true}
        view={false}
      />
    </PageWrapper>
  );
};
