import { useCallback } from 'react';
import { useCurrency } from '../../../../contexts/CurrencyContext';

/** Whole pounds, dollars or euros, as pennies are too much to read on a chart. A very large sum is shortened. */
export function useMoney() {
  const { currencyCode } = useCurrency();
  return useCallback(
    (value?: number | null) => {
      if (value == null) return '—';
      return new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: currencyCode,
        currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: 0,
        maximumFractionDigits: value >= 1_000_000 ? 1 : 0,
        ...(value >= 1_000_000 && { notation: 'compact' as const }),
      }).format(value);
    },
    [currencyCode]
  );
}
