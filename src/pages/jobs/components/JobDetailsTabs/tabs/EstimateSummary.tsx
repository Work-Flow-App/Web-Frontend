import React from 'react';
import * as S from './EstimateSummary.styles';

interface EstimateSummaryProps {
  total: number;
  waiting: number;
  approved: number;
  invoiced: number;
  format: (n?: number) => string;
}

const PARTS = [
  { key: 'waiting', label: 'Waiting approval', color: '#F59E0B' },
  { key: 'approved', label: 'Approved', color: '#10B981' },
  { key: 'invoiced', label: 'Invoiced', color: '#6366F1' },
] as const;

/** One summary card: the estimate total, a split bar by status, and the three amounts. */
export const EstimateSummary: React.FC<EstimateSummaryProps> = ({ total, waiting, approved, invoiced, format }) => {
  const values = { waiting, approved, invoiced };
  const sum = waiting + approved + invoiced;

  let hint = 'Add line items, then send them for approval.';
  if (sum > 0) {
    hint =
      waiting > 0
        ? 'Some items are waiting for the customer to approve.'
        : approved > 0
          ? 'Approved items are ready to invoice.'
          : 'Everything has been invoiced.';
  }

  return (
    <S.Card>
      <S.Top>
        <div>
          <S.Label>Estimate total</S.Label>
          <S.Total>{format(total)}</S.Total>
        </div>
        <S.Hint>{hint}</S.Hint>
      </S.Top>

      <S.Bar role="img" aria-label="Split of the estimate by status">
        {PARTS.map((p) =>
          sum > 0 && values[p.key] > 0 ? <S.BarPart key={p.key} $color={p.color} $pct={(values[p.key] / sum) * 100} /> : null
        )}
      </S.Bar>

      <S.Parts>
        {PARTS.map((p) => (
          <S.Part key={p.key}>
            <S.PartLabel>
              <S.Dot $color={p.color} />
              {p.label}
            </S.PartLabel>
            <S.PartValue>{format(values[p.key])}</S.PartValue>
          </S.Part>
        ))}
      </S.Parts>
    </S.Card>
  );
};
