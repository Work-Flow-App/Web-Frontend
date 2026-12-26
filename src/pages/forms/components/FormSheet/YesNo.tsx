import React from 'react';
import { useController } from 'react-hook-form';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import * as S from './FormSheet.styles';

interface AnswerProps {
  name: string;
  question: string;
}

/** Two big buttons. Neither is chosen until someone answers. */
export const YesNo: React.FC<AnswerProps> = ({ name, question }) => {
  const { field } = useController({ name });
  return (
    <S.Choices role="radiogroup" aria-label={question}>
      {(['true', 'false'] as const).map((value) => (
        <S.Choice key={value} role="radio" aria-checked={field.value === value} $on={field.value === value} onClick={() => field.onChange(value)}>
          {value === 'true' ? 'Yes' : 'No'}
        </S.Choice>
      ))}
    </S.Choices>
  );
};

export const TickBox: React.FC<AnswerProps> = ({ name, question }) => {
  const { field } = useController({ name });
  const ticked = field.value === true;
  return (
    <S.Choices>
      <S.Choice role="checkbox" aria-checked={ticked} aria-label={question} $on={ticked} onClick={() => field.onChange(!ticked)}>
        {ticked && <CheckRoundedIcon />}
        {ticked ? 'Ticked' : 'Tick this'}
      </S.Choice>
    </S.Choices>
  );
};
