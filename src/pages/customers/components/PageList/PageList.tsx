import React, { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageWrapper } from '../../../../components/UI/PageWrapper';
import Table from '../../../../components/UI/Table/Table';
import type { ITableAction } from '../../../../components/UI/Table/ITable';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../../components/UI/GlobalModal';
import { SetupForm } from '../SetupForm';
import { customerService, type CustomerResponse } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useFetch } from '../../../../hooks';
import { columns, type CustomerTableRow } from './DataColumn';

export const PageList: React.FC = () => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const hasAutoOpened = useRef(false);
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showSuccess, showError } = useSnackbar();

  const { data: rawCustomers, loading, error, refetch: fetchCustomers } = useFetch(
    () => customerService.getAllCustomers(),
    [],
    { onError: (err) => showError(extractErrorMessage(err, 'Failed to load customers')) }
  );

  const customers = useMemo((): CustomerTableRow[] => {
    const customersData = Array.isArray(rawCustomers) ? rawCustomers : [];
    return customersData.map((customer: CustomerResponse) => {
      const addr = customer.address;
      const addressParts = [addr?.street, addr?.city, addr?.postalCode, addr?.country].filter(Boolean);
      return {
        id: customer.id || 0,
        name: customer.name || '',
        email: customer.email || '',
        telephone: customer.telephone || '',
        mobile: customer.mobile || '',
        address: addressParts.join(', '),
        addedOn: customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '',
      };
    });
  }, [rawCustomers]);

  const handleAddCustomer = useCallback(() => {
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.MEDIUM,
      fieldName: 'addCustomer',
      children: (
        <SetupForm
          isModal={true}
          onSuccess={() => {
            resetGlobalModalOuterProps();
            fetchCustomers();
          }}
        />
      ),
    });
  }, [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchCustomers]);

  // Automatically trigger customer creation modal if ?openAddModal=true query parameter is present in URL
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get('openAddModal') === 'true' && !loading && !hasAutoOpened.current) {
      hasAutoOpened.current = true;
      navigate('/company/customers', { replace: true });
      handleAddCustomer();
    }
  }, [location.search, loading, navigate, handleAddCustomer]);

  const handleEditCustomer = useCallback(
    (customer: CustomerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.MEDIUM,
        fieldName: 'editCustomer',
        children: (
          <SetupForm
            isModal={true}
            customerId={customer.id}
            onSuccess={() => {
              resetGlobalModalOuterProps();
              fetchCustomers();
            }}
          />
        ),
      });
    },
    [setGlobalModalOuterProps, resetGlobalModalOuterProps, fetchCustomers]
  );

  const handleDeleteCustomer = useCallback(
    (customer: CustomerTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteCustomer',
        children: (
          <ConfirmationModal
            title="Delete Customer"
            message={`Are you sure you want to delete ${customer.name}?`}
            description="This action cannot be undone."
            variant="danger"
            confirmButtonText="Delete"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await customerService.deleteCustomer(customer.id);
                showSuccess(`${customer.name} deleted successfully`);
                resetGlobalModalOuterProps();
                fetchCustomers();
              } catch (error) {
                console.error('Error deleting customer:', error);
                showError(extractErrorMessage(error, 'Failed to delete customer'));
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
    [showSuccess, showError, fetchCustomers, setGlobalModalOuterProps, resetGlobalModalOuterProps]
  );

  const tableActions: ITableAction<CustomerTableRow>[] = useMemo(
    () => [
      {
        id: 'edit',
        label: 'Edit',
        onClick: handleEditCustomer,
      },
      {
        id: 'delete',
        label: 'Delete',
        onClick: handleDeleteCustomer,
        color: 'error' as const,
      },
    ],
    [handleEditCustomer, handleDeleteCustomer]
  );

  return (
    <PageWrapper
      title="All Customers"
      description="Manage customer details and information in one place."
      actions={[
        {
          label: 'Add Customer',
          onClick: handleAddCustomer,
          variant: 'contained',
          color: 'primary',
        },
      ]}
      showSearch
      onSearchChange={setSearch}
      searchPlaceholder="Search customers"
    >
      <Table<CustomerTableRow>
        columns={columns}
        data={customers}
        selectable
        showActions
        actions={tableActions}
        search={search}
        loading={loading}
        failed={!!error && { what: 'your customers', onRetry: fetchCustomers }}
        emptyMessage="No customers found. Add your first customer to get started."
        rowsPerPage={10}
        showPagination={true}
        enableStickyLeft={true}
        view={false}
      />
    </PageWrapper>
  );
};
