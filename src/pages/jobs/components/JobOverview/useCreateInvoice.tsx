import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ClientResponse, CustomerResponse, EstimateResponse, JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { isApproved } from '../JobDetailsTabs/tabs/invoiceRules';
import { InvoiceMaker } from '../JobEstimate/InvoiceMaker';

/** Opens the invoice window with every approved item on the job. Render `panel` once. */
export function useCreateInvoice(job: JobResponse, customer: CustomerResponse | null, client: ClientResponse | null) {
  const queryClient = useQueryClient();
  const { showError } = useSnackbar();
  const [opening, setOpening] = useState(false);
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);

  const createInvoice = async () => {
    if (!job.id || opening) return;
    setOpening(true);
    try {
      // Read again: items may have been approved or invoiced since the page opened
      const latest = await queryClient.fetchQuery(queries.estimateByJob(job.id));
      if (!latest.id || !(latest.lineItems ?? []).some(isApproved)) {
        showError('Nothing is approved yet. Approve items in the estimate first.');
        return;
      }
      setEstimate(latest);
    } catch {
      showError("Couldn't open the invoice. Try again.");
    } finally {
      setOpening(false);
    }
  };

  const panel = estimate && (
    <InvoiceMaker
      estimate={estimate}
      job={job}
      customer={customer}
      client={client}
      onClose={() => setEstimate(null)}
      onMade={() => void queryClient.invalidateQueries({ queryKey: ['estimates'] })}
    />
  );

  return { createInvoice, opening, panel };
}
