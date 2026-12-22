import React from 'react';
import { MetricCard } from './MetricCard';

interface FinancialCardProps {
  label: string;
  value: string;
  description?: string;
  loading?: boolean;
  onClick?: () => void;
}

/** Kept for compatibility; renders the redesigned MetricCard. */
export const FinancialCard: React.FC<FinancialCardProps> = ({ label, value, description = '', loading = false, onClick }) => (
  <MetricCard label={label} value={value} description={description} loading={loading} onClick={onClick} />
);
