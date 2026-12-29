import React from 'react';
import { useNavigate } from 'react-router-dom';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { FormSubmissionResponse, WorkerResponse } from '../../../../services/api';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { checkedByField, otherAnswers, problemsOf, questionOf, titleOf } from './lights';
import * as S from './TrafficLight.styles';
import { firstName } from '../../../../utils/words';

interface ProblemCardProps {
  form: FormSubmissionResponse;
  worker?: WorkerResponse;
  checking: boolean;
  onCheck: () => void;
}

/** A finished form with a "No": what was wrong, what else they wrote, and what to do. */
export const ProblemCard: React.FC<ProblemCardProps> = ({ form, worker, checking, onCheck }) => {
  const navigate = useNavigate();
  const phone = worker?.mobile || worker?.telephone;
  const who = firstName(form.workerName);
  return (
    <S.Problem aria-label={`${titleOf(form)}, ${form.workerName ?? ''}`}>
      <header>
        <FormFace worker={worker} id={form.workerId} name={form.workerName} size={52} />
        <S.About>
          <b>{form.workerName || 'Nobody'}</b>
          <small>{[titleOf(form), form.jobRef && `Job ${form.jobRef}`].filter(Boolean).join(', ')}</small>
        </S.About>
      </header>
      <S.Said>
        {problemsOf(form).map((value) => (
          <li key={value.fieldId}>
            <span>{questionOf(value)}</span>
            <b>No</b>
          </li>
        ))}
      </S.Said>
      <S.Answers>
        {otherAnswers(form).map(({ question, answer }, index) => (
          <div key={index}>
            <dt>{question}</dt>
            <dd>{answer}</dd>
          </div>
        ))}
      </S.Answers>
      <div className="actions">
        <S.Strong disabled={checking} onClick={onCheck}>
          <CheckRoundedIcon />
          I have checked this
        </S.Strong>
        {phone && (
          <S.Plain href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
            <CallRoundedIcon />
            Call {who}
          </S.Plain>
        )}
        <S.Plain onClick={() => navigate(`/company/forms/submissions/${form.id}`)}>Open the form</S.Plain>
      </div>
      {!checkedByField(form) && <p className="note">Only this computer will remember that you checked it. Add a “Checked by” question for the office to save it for everyone.</p>}
    </S.Problem>
  );
};
