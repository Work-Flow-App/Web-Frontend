import { useCallback } from 'react';
import { useCurrency } from '../../../../contexts/CurrencyContext';

/** Money in the company's currency, without empty pennies: £500, £12.50 */
export const useMoney = () => {
  const { formatCurrency } = useCurrency();
  return useCallback((amount?: number | null) => formatCurrency(amount ?? 0).replace(/[.,]00(?=\D*$)/, ''), [formatCurrency]);
};
