import React, { useState } from 'react';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { Month } from './invoiceRules';
import * as S from './InvoiceDesk.styles';

interface MonthLineProps {
  months: Month[];
  month?: string;
  phone: boolean;
  money: (value: number) => string;
  /** On a phone the arrows share a line with this */
  total: React.ReactNode;
  onPick: (month?: string) => void;
}

/** How much was invoiced each month. Press one to see only its invoices. */
export const MonthLine: React.FC<MonthLineProps> = ({ months, month, phone, money, total, onPick }) => {
  const size = phone ? 4 : 6;
  const last = Math.max(0, months.length - size);
  const chosen = months.findIndex(({ key }) => key === month);
  // null: the newest months, or the ones around the month in the address bar
  const [moved, setMoved] = useState<number | null>(null);
  const start = Math.min(last, Math.max(0, moved ?? (chosen >= 0 && chosen < last ? chosen : last)));
  const shown = months.slice(start, start + size);

  const arrows = months.length > size && (
    <S.Arrows>
      <S.Arrow aria-label="Earlier months" disabled={start === 0} onClick={() => setMoved(start - size + 1)}>
        <ChevronLeftRoundedIcon />
      </S.Arrow>
      <S.Arrow aria-label="Later months" disabled={start === last} onClick={() => setMoved(start + size - 1)}>
        <ChevronRightRoundedIcon />
      </S.Arrow>
    </S.Arrows>
  );
  const line = (
    <S.Months $count={size} role="group" aria-label="Invoiced each month">
      {shown.map(({ key, name, short, total: sum, count }) => (
        <S.MonthButton
          key={key}
          $on={key === month}
          $quiet={Boolean(month) && key !== month}
          $empty={!count}
          aria-pressed={key === month}
          aria-label={`${name}, ${count ? `${money(sum)} in ${count === 1 ? '1 invoice' : `${count} invoices`}` : 'no invoices'}`}
          onClick={() => {
            setMoved(start);
            onPick(key === month ? undefined : key);
          }}
        >
          <span>{short}</span>
          {/* Whole pounds are enough here, and they fit */}
          <b>{count ? money(Math.round(sum)) : 'None'}</b>
          <i />
        </S.MonthButton>
      ))}
    </S.Months>
  );

  return phone ? (
    <>
      <S.TotalRow>
        {total}
        {arrows}
      </S.TotalRow>
      <S.MonthRow>{line}</S.MonthRow>
    </>
  ) : (
    <S.MonthRow>
      {line}
      {arrows}
    </S.MonthRow>
  );
};
