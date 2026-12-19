import React from 'react';
import { useCurrency } from '../../../../../contexts/CurrencyContext';
import { MetricCard } from './MetricCard';
import * as S from './MetricsRow.styles';

interface MetricsRowProps {
  newJobsCount?: number;
  totalJobsCount?: number;
  loading?: boolean;
  onCardClick?: (metricId: string) => void;

  waitingApprovalValue?: number;
  approvedValue?: number;
  invoicedValue?: number;
  loadingFinancial?: boolean;
}

/**
 * The four figures an owner checks first. Job status counts (new, in progress,
 * completed, archived) now live as tabs on the Jobs table below.
 */
export const MetricsRow: React.FC<MetricsRowProps> = ({
  newJobsCount = 0,
  totalJobsCount = 0,
  loading = false,
  onCardClick,
  waitingApprovalValue,
  approvedValue,
  invoicedValue,
  loadingFinancial = false,
}) => {
  const { formatCurrency } = useCurrency();

  return (
    <S.MetricsGrid>
      <MetricCard
        label="Waiting for approval"
        value={formatCurrency(waitingApprovalValue ?? 0)}
        description="Quotes your customers haven't approved yet"
        loading={loadingFinancial}
        onClick={() => onCardClick?.('waiting_approval')}
      />
      <MetricCard
        label="Approved, not invoiced"
        value={formatCurrency(approvedValue ?? 0)}
        description="Work you can bill for now"
        loading={loadingFinancial}
        onClick={() => onCardClick?.('approved')}
      />
      <MetricCard
        label="Invoiced so far"
        value={formatCurrency(invoicedValue ?? 0)}
        description="Total invoiced, including any already paid"
        loading={loadingFinancial}
        onClick={() => onCardClick?.('invoiced')}
      />
      <MetricCard
        label="New jobs"
        value={newJobsCount}
        description={`Not started yet, out of ${totalJobsCount} jobs`}
        tone={newJobsCount > 0 ? 'alert' : 'default'}
        loading={loading}
        onClick={() => onCardClick?.('new_jobs')}
      />
    </S.MetricsGrid>
  );
};
