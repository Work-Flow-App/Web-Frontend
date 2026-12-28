import React from 'react';
import { localDateString } from '../JobDetailsTabs/tabs/invoiceRules';
import { Field } from '../../../../components/UI/PageParts/PageParts.styles';
import * as S from './JobEstimate.styles';

interface DueChoiceProps {
  days: [label: string, day: string][];
  value: string;
  onChange: (day: string) => void;
}

/** The usual days to press, and a box for any other date. */
export const DueChoice: React.FC<DueChoiceProps> = ({ days, value, onChange }) => (
  <>
    <S.Choices>
      {days.map(([label, day]) => (
        <S.Choice key={label} $on={value === day} aria-pressed={value === day} onClick={() => onChange(day)}>
          {label}
        </S.Choice>
      ))}
    </S.Choices>
    <Field type="date" aria-label="Or choose a date" min={localDateString()} value={value} onChange={(event) => onChange(event.target.value)} />
  </>
);
