import React, { useCallback, useEffect, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { CustomerFormSchema, type CustomerFormData } from '../../schema/CustomerFormSchema';
import { SetupFormWrapper } from '../../../../components/UI/SetupFormWrapper';
import { CustomerFormFields } from '../CustomerFormFields';
import { Loader } from '../../../../components/UI';
import { customerService, type CustomerCreateRequest } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { useNavigate } from 'react-router-dom';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal/context';

export interface SetupFormProps {
  isModal?: boolean;
  customerId?: number;
  onSuccess?: () => void;
}

export const SetupForm: React.FC<SetupFormProps> = ({ isModal = false, customerId, onSuccess }) => {
  const { showSuccess, showError } = useSnackbar();
  const navigate = useNavigate();
  const { updateModalTitle, updateGlobalModalInnerConfig } = useGlobalModalInnerContext();
  const [customerData, setCustomerData] = useState<Partial<CustomerFormData> | undefined>(undefined);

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
    data: customerResponse,
    isLoading: fetchLoading,
    isError: fetchError,
  } = useQuery({
    queryKey: ['customers', customerId],
    queryFn: () => customerService.getCustomerById(customerId!),
    enabled: !!customerId,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status && status >= 400 && status < 500) return false;
      return failureCount < 1;
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to load customer data'));
    },
  });

  useEffect(() => {
    if (customerResponse) {
      const customer = customerResponse.data;
      setCustomerData({
        name: customer.name || '',
        email: customer.email || '',
        telephone: customer.telephone || '',
        mobile: customer.mobile || '',
        street: customer.address?.street || '',
        city: customer.address?.city || '',
        postalCode: customer.address?.postalCode || '',
        country: customer.address?.country || '',
      });
    }
  }, [customerResponse]);

  // TanStack Mutation: create/update customer
  const createCustomerMutation = useMutation({
    mutationFn: (data: CustomerCreateRequest) => customerService.createCustomer(data),
    onSuccess: (response) => {
      showSuccess(
        response.data.name ? `${response.data.name} added successfully` : 'Customer added successfully'
      );
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to add customer'));
      throw error;
    },
  });

  const updateCustomerMutation = useMutation({
    mutationFn: (data: { customerId: number; requestData: any }) =>
      customerService.updateCustomer(data.customerId, data.requestData),
    onSuccess: (response) => {
      showSuccess(
        response.data.name ? `${response.data.name} updated successfully` : 'Customer updated successfully'
      );
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to update customer'));
      throw error;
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
        const payload = {
          name: data.name,
          email: data.email,
          telephone: data.telephone,
          mobile: data.mobile,
          address,
        };
        updateCustomerMutation.mutate({ customerId, requestData: payload });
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
        createCustomerMutation.mutate(createPayload);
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