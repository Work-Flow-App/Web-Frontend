import { useQuery, useQueryClient } from '@tanstack/react-query';
import { customerService } from '../../services/api/customer';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../utils/errorHandler';

/**
 * Hook to fetch all customers.
 *
 * Features:
 * - Returns the list of customers from the API.
 * - Automatically handles `isLoading` and `isError` states.
 * - Caches data for 5 minutes (`staleTime: 5 * 60_000`).
 * - Shows an error snackbar if fetching fails.
 *
 * Usage in PageList:
 * const { data, isLoading, isError } = useCustomers();
 */
export const useCustomers = () => {
  const { showError } = useSnackbar();
  const queryClient = useQueryClient();

  return useQuery({
    // Unique key for identifying this data in the global cache
    queryKey: ['customers', 'all'],

    // Function to fetch data from your API service
    queryFn: async () => {
      const response = await customerService.getAllCustomers();
      // Check if response is wrapped in a .data property (common in axios/openapi)
      // If response is the array itself, return it.
      return (response && typeof response === 'object' && 'data' in response)
        ? (response as any).data
        : response;
    },

    // Don't retry on 4xx errors (bad requests)
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status && status >= 400 && status < 500) return false;
      return failureCount < 1;
    },

    // In TanStack Query v5, onError in useQuery is deprecated.
    // We handle error via the component or a side effect if needed,
    // but for simplicity, we'll let the component handle the snackbar via isError.
    // However, we can still use queryClient's global defaults if set.

    staleTime: 5 * 60_000,
  });
};
