import React, { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { CustomerFormSchema, type CustomerFormData } from '../../schema/CustomerFormSchema';
import { SetupFormWrapper } from '../../../../components/UI/SetupFormWrapper';
import { CustomerFormFields } from '../CustomerFormFields';
import { Loader } from '../../../../components/UI';
import {
  customerService,
  type CustomerCreateRequest,
  type CustomerResponse,
  type CustomerUpdateRequest,
} from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useNavigate } from 'react-router-dom';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal/context';

const toFormData = (customer: CustomerResponse): Partial<CustomerFormData> => ({
  name: customer.name || '',
  email: customer.email || '',
  telephone: customer.telephone || '',
  mobile: customer.mobile || '',
  street: customer.address?.street || '',
  city: customer.address?.city || '',
  postalCode: customer.address?.postalCode || '',
  country: customer.address?.country || '',
});

export interface SetupFormProps {
  isModal?: boolean;
  customerId?: number;
  onSuccess?: () => void;
}

export const SetupForm: React.FC<SetupFormProps> = ({ isModal = false, customerId, onSuccess }) => {
  const { showSuccess, showError } = useSnackbar();
  const navigate = useNavigate();
  const { updateModalTitle, updateGlobalModalInnerConfig } = useGlobalModalInnerContext();

  useEffect(() => {
    if (isModal) {
      updateModalTitle(customerId ? 'Edit Customer' : 'Add New Customer');
      updateGlobalModalInnerConfig({
        confirmModalButtonText: customerId ? 'Update' : 'Add Customer',
      });
    }
  }, [isModal, customerId, updateModalTitle, updateGlobalModalInnerConfig]);

  // TanStack Query: fetch single customer when editing
  const {
    data: customer,
    isLoading: fetchLoading,
    isError: fetchError,
  } = useQuery({
    ...queries.customer(customerId ?? 0),
    enabled: !!customerId,
  });

  useEffect(() => {
    if (fetchError) {
      showError('Failed to load customer data');
    }
  }, [fetchError, showError]);

  const customerData = useMemo(
    () => (customer ? toFormData(customer) : undefined),
    [customer]
  );

  // TanStack Mutation: create/update customer
  const createCustomerMutation = useMutation({
    mutationFn: (data: CustomerCreateRequest) => customerService.createCustomer(data),
    onSuccess: (response) => {
      showSuccess(
        response.data.name ? `${response.data.name} added successfully` : 'Customer added successfully'
      );
    },
    onError: (error: unknown) => {
      showError(extractErrorMessage(error, 'Failed to add customer'));
    },
  });

  const updateCustomerMutation = useMutation({
    mutationFn: (data: { customerId: number; requestData: CustomerUpdateRequest }) =>
      customerService.updateCustomer(data.customerId, data.requestData),
    onSuccess: (response) => {
      showSuccess(
        response.data.name ? `${response.data.name} updated successfully` : 'Customer updated successfully'
      );
    },
    onError: (error: unknown) => {
      showError(extractErrorMessage(error, 'Failed to update customer'));
    },
  });

  const handleSubmit = useCallback(
    async (data: CustomerFormData) => {
      const address = {
        street: data.street,
        city: data.city,
        postalCode: data.postalCode,
        country: data.country,
      };

      if (customerId) {
        const payload: CustomerUpdateRequest = {
          name: data.name,
          email: data.email,
          telephone: data.telephone,
          mobile: data.mobile,
          address,
        };
        await updateCustomerMutation.mutateAsync({ customerId, requestData: payload });
      } else {
        const createPayload: CustomerCreateRequest = {
          name: data.name,
        };
        if (data.email) createPayload.email = data.email;
        if (data.telephone) createPayload.telephone = data.telephone;
        if (data.mobile) createPayload.mobile = data.mobile;
        if (data.street || data.city || data.postalCode || data.country) {
          createPayload.address = address;
        }
        await createCustomerMutation.mutateAsync(createPayload);
      }

      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/customers');
      }
    },
    [customerId, onSuccess, navigate, createCustomerMutation, updateCustomerMutation]
  );

  if (fetchLoading) {
    return <Loader />;
  }

  return (
    <SetupFormWrapper
      schema={CustomerFormSchema}
      onSubmit={handleSubmit}
      defaultValues={customerData}
      isModal={isModal}
    >
      <CustomerFormFields />
    </SetupFormWrapper>
  );
};