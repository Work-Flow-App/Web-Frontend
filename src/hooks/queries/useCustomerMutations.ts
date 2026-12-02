import { useMutation, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/api/customer';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../utils/errorHandler';

/**
 * Hook to perform create/update/delete operations on customers.
 *
 * Features:
 * - Creates, updates, and deletes customers.
 * - Automatically invalidates the 'customers/all' query key on success
 *   so the list refreshes instantly.
 * - Shows success/error snackbars.
 */
export const useCustomerMutations = () => {
  const { showSuccess, showError } = useSnackbar();
  const queryClient = useQueryClient();

  // Create a new customer
  const createCustomer = useMutation({
    mutationFn: (data: any) => {
      return customerService.createCustomer(data);
    },
    onSuccess: (response: any) => {
      const name = response?.data?.name || response?.name;
      showSuccess(name ? `${name} added successfully` : 'Customer added successfully');

      // Wake up the Waiter: invalidate the cache for the list
      queryClient.invalidateQueries({ queryKey: ['customers', 'all'] });
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to add customer'));
    },
  });

  // Update an existing customer
  const updateCustomer = useMutation({
    mutationFn: (data: { customerId: number; requestData: any }) => {
      return customerService.updateCustomer(data.customerId, data.requestData);
    },
    onSuccess: (response: any) => {
      const name = response?.data?.name || response?.name;
      showSuccess(name ? `${name} updated successfully` : 'Customer updated successfully');

      // Wake up the Waiter
      queryClient.invalidateQueries({ queryKey: ['customers', 'all'] });
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to update customer'));
    },
  });

  // Delete a customer
  const deleteCustomer = useMutation({
    mutationFn: (data: { customerId: number }) => {
      return customerService.deleteCustomer(data.customerId);
    },
    onSuccess: () => {
      showSuccess('Customer deleted successfully');

      // Wake up the Waiter
      queryClient.invalidateQueries({ queryKey: ['customers', 'all'] });
    },
    onError: (error: any) => {
      showError(extractErrorMessage(error, 'Failed to delete customer'));
    },
  });

  return {
    createCustomer: createCustomer.mutate,
    updateCustomer: updateCustomer.mutate,
    deleteCustomer: deleteCustomer.mutate,

    // Also return the full mutation objects if you want to check their loading state
    createCustomerMutation: createCustomer,
    updateCustomerMutation: updateCustomer,
    deleteCustomerMutation: deleteCustomer,
  };
};